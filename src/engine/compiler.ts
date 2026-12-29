import { CURATOR_PRINCIPLES } from '../data/principles';
import { ASPECT_RATIOS, FUSION_MODES, MJ_VERSIONS } from '../data/suggestions';
import { CONCEPTUAL_THEMES, THEME_LEXICON } from '../data/themes';
import type {
  AbsurdRecipeV2,
  AbsurdState,
  AspectRatio,
  BatchEntry,
  CompiledPromptResult,
  CuratorPlaque,
  FusionMode,
  MidjourneyParams,
  MjVersion,
  PromptLayers,
} from '../types/absurd';
import { getPool, pickRandomObject } from './catalog';
import { createSeedRng, generateRandomSeed, pickFrom } from './prng';
import { buildCuratorPlaque, cleanClause, synthesizeLayers } from './synthesizer';

export interface CompilePromptParams {
  principleId: string;
  layers: PromptLayers;
  crossBreed: boolean;
  antiGravity: boolean;
  seed: number;
  mj: MidjourneyParams;
}

const VALID_FUSION_MODES = new Set<FusionMode>(FUSION_MODES.map((m) => m.id));
const VALID_VERSIONS = new Set<MjVersion>(MJ_VERSIONS);
const VALID_ARS = new Set<AspectRatio>(ASPECT_RATIOS);

function clampRounded(raw: string, min: number, max: number): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return null;
  return Math.max(min, Math.min(max, Math.round(num)));
}

/** Single source of truth for Midjourney prompt compilation (stage, batch, API, export). */
export function compilePrompt(params: CompilePromptParams): CompiledPromptResult {
  const principle =
    CURATOR_PRINCIPLES.find((p) => p.id === params.principleId) ?? CURATOR_PRINCIPLES[0];
  const base = cleanClause(params.layers.base) || 'everyday object';
  const mod = cleanClause(params.layers.mod);
  const detail = cleanClause(params.layers.detail);
  const mats = cleanClause(params.layers.materials);

  const segments: string[] = [];
  let mainObj = `A hyperrealistic photograph of ${
    params.crossBreed ? base : `an authentic ${base.toLowerCase()}`
  }, ${principle.promptRule}`;
  if (mod) mainObj += `, ${mod}`;
  if (detail) mainObj += `, finished with ${detail}`;
  segments.push(`${mainObj}.`);

  if (params.antiGravity) {
    segments.push(
      'The object is suspended in mid-air in anti-gravity with natural directional shadow cast below.',
    );
  }

  if (mats) {
    segments.push(`Physical materials: ${mats}.`);
  }

  if (params.mj.materialRealism) {
    segments.push(
      'Extreme detail on authentic, slightly worn physical textures and real-world materials, sharp focus, documentary photography.',
    );
  }

  if (params.mj.pureWhite) {
    segments.push('Isolated on a pure clean white minimalist background, soft even diffused lighting.');
  }

  const customDir = params.mj.customDirectives.trim();
  if (customDir) {
    segments.push(customDir);
  }

  const body = segments.join(' ');
  const flags: string[] = [`--ar ${params.mj.ar}`];

  if (params.mj.version === 'niji 6') {
    flags.push('--niji 6');
  } else {
    flags.push(`--v ${params.mj.version}`);
  }

  if (params.mj.styleRaw) {
    flags.push('--style raw');
  }

  const stylize = clampRounded(params.mj.stylize, 0, 1000);
  if (stylize !== null) flags.push(`--s ${stylize}`);

  const chaos = clampRounded(params.mj.chaos, 0, 100);
  if (chaos !== null) flags.push(`--c ${chaos}`);

  const weird = clampRounded(params.mj.weird, 0, 3000);
  if (weird !== null) flags.push(`--w ${weird}`);

  const profiles = params.mj.profiles.map((p) => p.trim()).filter(Boolean);
  if (profiles.length > 0) {
    flags.push(`--p ${profiles.join(' ')}`);
  }

  if (params.mj.seedFlag) {
    flags.push(`--seed ${params.seed}`);
  }

  const noTerms = params.mj.noTerms.trim();
  if (noTerms) {
    flags.push(`--no ${noTerms}`);
  }

  const fullPrompt = `${body} ${flags.join(' ')}`.trim();
  return { body, fullPrompt, flags };
}

export function generateBatch(state: AbsurdState, count = 5): BatchEntry[] {
  const safeCount = Math.max(1, Math.min(50, Math.round(count)));
  const batchSeed = generateRandomSeed();
  const rng = createSeedRng(batchSeed, `batch:${safeCount}:${state.nonce}`);
  const poolA = getPool(state.catA);
  const usedObjA = new Set<string>();
  const entries: BatchEntry[] = [];

  for (let i = 0; i < safeCount; i++) {
    const itemSeed = Math.floor(100000 + rng() * 900000);
    let objA = state.objA;
    if (!state.locks.objA) {
      const available = poolA.filter((item) => !usedObjA.has(item.name));
      if (available.length > 0) {
        objA = pickFrom(available, rng).name;
      } else {
        objA = pickRandomObject(state.catA, i > 0 ? entries[i - 1].objA : state.objA, rng).name;
      }
      usedObjA.add(objA);
    }

    const objB = state.crossBreed
      ? state.locks.objB
        ? state.objB
        : pickRandomObject(state.catB, objA, rng).name
      : null;

    const theme = state.locks.theme ? state.theme : pickFrom(CONCEPTUAL_THEMES, rng).id;
    const principleId = state.locks.principle
      ? state.principleId
      : pickFrom(CURATOR_PRINCIPLES, rng).id;
    const antiGravity = state.locks.antiGravity ? state.antiGravity : rng() < 0.25;

    const { layers } = synthesizeLayers(
      {
        seed: itemSeed,
        theme,
        principleId,
        objA,
        objB: objB ?? '',
        crossBreed: state.crossBreed,
        fusionMode: state.fusionMode,
        layers: state.layers,
        locks: state.locks,
      },
      'full',
      state.nonce + i + 1,
    );

    const compiled = compilePrompt({
      principleId,
      layers,
      crossBreed: state.crossBreed,
      antiGravity,
      seed: itemSeed,
      mj: state.mj,
    });

    entries.push({
      id: `batch-${batchSeed}-${i + 1}`,
      index: i + 1,
      seed: itemSeed,
      title: objB ? `${objA} × ${objB}` : objA,
      objA,
      objB,
      theme,
      principleId,
      promptBody: compiled.body,
      promptFull: compiled.fullPrompt,
    });
  }

  return entries;
}

export function buildRecipeJson(state: AbsurdState): AbsurdRecipeV2 {
  const activePrompt = state.promptOverride ?? state.lastCompiledFull;
  return {
    schema: 'absurd-ai/recipe/v2',
    createdAt: new Date().toISOString(),
    seed: state.seed,
    title: state.title,
    baseObject: state.objA,
    crossBreed: state.crossBreed,
    crossBreedObject: state.crossBreed ? state.objB : null,
    fusionMode: state.crossBreed ? state.fusionMode : null,
    theme: state.theme,
    principle: state.principleId,
    antiGravity: state.antiGravity,
    layers: { ...state.layers },
    mjOptions: {
      ...state.mj,
      profiles: [...state.mj.profiles],
    },
    plaque: { ...state.plaque },
    promptBody: state.lastCompiledBody,
    midjourneyPrompt: activePrompt,
  };
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function parseRecipeJson(
  raw: string | AbsurdRecipeV2,
): { ok: true; recipe: AbsurdRecipeV2 } | { ok: false; error: string } {
  let parsed: unknown;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, error: 'Invalid JSON syntax' };
    }
  } else {
    parsed = raw;
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Recipe must be a JSON object' };
  }

  if (parsed.schema !== 'absurd-ai/recipe/v2') {
    return { ok: false, error: 'Unsupported schema (expected absurd-ai/recipe/v2)' };
  }

  if (typeof parsed.baseObject !== 'string' || !parsed.baseObject.trim()) {
    return { ok: false, error: 'Missing or invalid baseObject' };
  }

  if (typeof parsed.seed !== 'number' || !Number.isFinite(parsed.seed) || parsed.seed < 0) {
    return { ok: false, error: 'Missing or invalid numeric seed' };
  }

  if (typeof parsed.theme !== 'string' || !(parsed.theme in THEME_LEXICON)) {
    return { ok: false, error: 'Unknown conceptual theme' };
  }

  if (
    typeof parsed.principle !== 'string' ||
    !CURATOR_PRINCIPLES.some((p) => p.id === parsed.principle)
  ) {
    return { ok: false, error: 'Unknown curator principle' };
  }

  if (!isRecord(parsed.layers)) {
    return { ok: false, error: 'Missing layers object' };
  }
  const rawLayers = parsed.layers;
  const layers: PromptLayers = {
    base: typeof rawLayers.base === 'string' ? rawLayers.base : parsed.baseObject.trim(),
    mod: typeof rawLayers.mod === 'string' ? rawLayers.mod : '',
    detail: typeof rawLayers.detail === 'string' ? rawLayers.detail : '',
    materials: typeof rawLayers.materials === 'string' ? rawLayers.materials : '',
  };

  if (!isRecord(parsed.mjOptions)) {
    return { ok: false, error: 'Missing mjOptions object' };
  }
  const rawMj = parsed.mjOptions;
  const version: MjVersion =
    typeof rawMj.version === 'string' && VALID_VERSIONS.has(rawMj.version as MjVersion)
      ? (rawMj.version as MjVersion)
      : '9';
  const ar: AspectRatio =
    typeof rawMj.ar === 'string' && VALID_ARS.has(rawMj.ar as AspectRatio)
      ? (rawMj.ar as AspectRatio)
      : '3:4';

  const mjOptions: MidjourneyParams = {
    version,
    ar,
    stylize: typeof rawMj.stylize === 'string' ? rawMj.stylize : String(rawMj.stylize ?? ''),
    chaos: typeof rawMj.chaos === 'string' ? rawMj.chaos : String(rawMj.chaos ?? ''),
    weird: typeof rawMj.weird === 'string' ? rawMj.weird : String(rawMj.weird ?? ''),
    styleRaw: Boolean(rawMj.styleRaw),
    seedFlag: Boolean(rawMj.seedFlag),
    materialRealism: rawMj.materialRealism === undefined ? true : Boolean(rawMj.materialRealism),
    pureWhite: Boolean(rawMj.pureWhite),
    profiles: Array.isArray(rawMj.profiles)
      ? rawMj.profiles.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).map((p) => p.trim())
      : [],
    noTerms: typeof rawMj.noTerms === 'string' ? rawMj.noTerms : '',
    customDirectives: typeof rawMj.customDirectives === 'string' ? rawMj.customDirectives : '',
  };

  const crossBreed = Boolean(parsed.crossBreed);
  const crossBreedObject =
    typeof parsed.crossBreedObject === 'string' && parsed.crossBreedObject.trim()
      ? parsed.crossBreedObject.trim()
      : null;

  let fusionMode: FusionMode | null = null;
  if (parsed.fusionMode !== null && parsed.fusionMode !== undefined) {
    if (
      typeof parsed.fusionMode === 'string' &&
      VALID_FUSION_MODES.has(parsed.fusionMode as FusionMode)
    ) {
      fusionMode = parsed.fusionMode as FusionMode;
    } else {
      return { ok: false, error: 'Invalid fusionMode' };
    }
  } else if (crossBreed) {
    fusionMode = 'hybrid';
  }

  const seed = Math.round(parsed.seed);
  const title =
    typeof parsed.title === 'string' && parsed.title.trim()
      ? parsed.title.trim()
      : parsed.baseObject.trim();

  let plaque: CuratorPlaque;
  if (
    isRecord(parsed.plaque) &&
    typeof parsed.plaque.title === 'string' &&
    typeof parsed.plaque.statement === 'string' &&
    typeof parsed.plaque.materials === 'string' &&
    typeof parsed.plaque.themeCode === 'string' &&
    typeof parsed.plaque.principleName === 'string'
  ) {
    plaque = {
      title: parsed.plaque.title,
      year: typeof parsed.plaque.year === 'number' ? parsed.plaque.year : 2026,
      statement: parsed.plaque.statement,
      materials: parsed.plaque.materials,
      themeCode: parsed.plaque.themeCode,
      principleName: parsed.plaque.principleName,
      seed: typeof parsed.plaque.seed === 'number' ? Math.round(parsed.plaque.seed) : seed,
    };
  } else {
    plaque = buildCuratorPlaque(
      { seed, theme: parsed.theme, principleId: parsed.principle, lang: 'en' },
      layers,
      title,
      createSeedRng(seed, `plaque:${parsed.theme}:${parsed.principle}`),
    );
  }

  const compiled = compilePrompt({
    principleId: parsed.principle,
    layers,
    crossBreed: crossBreed && Boolean(crossBreedObject),
    antiGravity: Boolean(parsed.antiGravity),
    seed,
    mj: mjOptions,
  });

  const recipe: AbsurdRecipeV2 = {
    schema: 'absurd-ai/recipe/v2',
    createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : new Date().toISOString(),
    seed,
    title,
    baseObject: parsed.baseObject.trim(),
    crossBreed: crossBreed && Boolean(crossBreedObject),
    crossBreedObject: crossBreed ? crossBreedObject : null,
    fusionMode: crossBreed ? fusionMode : null,
    theme: parsed.theme,
    principle: parsed.principle,
    antiGravity: Boolean(parsed.antiGravity),
    layers,
    mjOptions,
    plaque,
    promptBody: typeof parsed.promptBody === 'string' ? parsed.promptBody : compiled.body,
    midjourneyPrompt:
      typeof parsed.midjourneyPrompt === 'string' ? parsed.midjourneyPrompt : compiled.fullPrompt,
  };

  return { ok: true, recipe };
}

export function buildMarkdownCard(state: AbsurdState): string {
  const themeObj =
    CONCEPTUAL_THEMES.find((t) => t.id === state.theme) ?? CONCEPTUAL_THEMES[0];
  const principleObj =
    CURATOR_PRINCIPLES.find((p) => p.id === state.principleId) ?? CURATOR_PRINCIPLES[0];
  const activePrompt = state.promptOverride ?? state.lastCompiledFull;

  return [
    `### ${state.plaque.title || state.title}`,
    `**Theme:** ${themeObj.code} — ${themeObj.en}  `,
    `**Principle:** ${principleObj.en}  `,
    `**Seed:** #${state.seed}`,
    '',
    `> ${state.plaque.statement}`,
    '',
    `**Materials:** ${state.plaque.materials || state.layers.materials}`,
    '',
    '```text',
    activePrompt,
    '```',
  ].join('\n');
}
