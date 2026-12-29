import { CURATOR_PRINCIPLES } from '../data/principles';
import { FUSION_TEMPLATES, LAYER_SUGGESTIONS } from '../data/suggestions';
import { CONCEPTUAL_THEMES, THEME_LEXICON } from '../data/themes';
import type {
  CuratorPlaque,
  FusionMode,
  LocksState,
  PromptLayers,
  UiLang,
} from '../types/absurd';
import { createSeedRng, pickFrom } from './prng';

export interface SynthesizeParams {
  seed: number;
  theme: string;
  principleId: string;
  objA: string;
  objB: string;
  crossBreed: boolean;
  fusionMode: FusionMode;
  layers?: Partial<PromptLayers>;
  locks?: Partial<LocksState>;
}

export interface SynthesizeResult {
  layers: PromptLayers;
  title: string;
}

export interface PlaqueParams {
  seed: number;
  theme: string;
  principleId: string;
  lang?: UiLang;
}

const MATERIAL_KEYWORDS: ReadonlyArray<readonly [string, string]> = [
  ['marble', 'honed veined marble'],
  ['concrete', 'poured raw aggregate concrete'],
  ['bronze', 'patinated cast bronze'],
  ['brass', 'tarnished stamped brass'],
  ['iron', 'oxidized cast iron'],
  ['steel', 'weathered tubular steel'],
  ['wood', 'aged weathered timber'],
  ['oak', 'scarred solid oak'],
  ['porcelain', 'hairline-crazed glazed porcelain'],
  ['glass', 'hand-blown borosilicate glass'],
  ['copper', 'oxidized copper micro-wire'],
  ['moss', 'preserved woodland moss'],
  ['granite', 'rough-hewn quarry granite'],
  ['stone', 'weathered natural stone'],
  ['canvas', 'waxed heavy cotton canvas'],
  ['bakelite', 'matte molded vintage bakelite'],
  ['chain', 'rusted industrial iron chain'],
  ['paper', 'yellowed archival rag paper'],
  ['rubber', 'aged industrial vulcanized rubber'],
];

export function cleanClause(str?: string | null): string {
  return (str ?? '').trim().replace(/\.$/, '');
}

export function extractMaterials(text: string, themeId: string, rng: () => number): string {
  const lex = THEME_LEXICON[themeId] ?? THEME_LEXICON.Bureaucracy;
  const combined = text.toLowerCase();
  const found: string[] = [];

  for (const [keyword, label] of MATERIAL_KEYWORDS) {
    if (combined.includes(keyword) && !found.includes(label)) {
      found.push(label);
    }
    if (found.length >= 3) break;
  }

  return found.length >= 2 ? found.join(', ') : pickFrom(lex.materials, rng);
}

/**
 * Pure, deterministic layer & exhibition title synthesis.
 * Never reads Date.now() or Math.random(); vary `nonce` to get fresh unlocked variations
 * while keeping identical `{seed, theme, principleId, objA, objB, crossBreed, fusionMode, nonce}` reproducible.
 */
export function synthesizeLayers(
  params: SynthesizeParams,
  mode: 'full' | 'selective' = 'full',
  nonce = 0,
): SynthesizeResult {
  const lex = THEME_LEXICON[params.theme] ?? THEME_LEXICON.Bureaucracy;
  const locks = params.locks ?? {};
  const prevLayers = params.layers ?? {};

  const saltCore = `${params.theme}:${params.principleId}:${params.objA}:${params.objB}:${params.crossBreed ? params.fusionMode : 'single'}:${mode}:${nonce}`;
  const mainRng = createSeedRng(params.seed, `synth:${saltCore}`);
  const modRng = createSeedRng(params.seed, `mod:${saltCore}`);
  const detRng = createSeedRng(params.seed, `det:${saltCore}`);

  // BASE
  let base: string;
  if (locks.layerBase) {
    base = prevLayers.base ?? '';
  } else if (params.crossBreed && params.objB.trim()) {
    const template = FUSION_TEMPLATES[params.fusionMode] ?? FUSION_TEMPLATES.hybrid;
    base = template(params.objA.trim().toLowerCase(), params.objB.trim().toLowerCase());
  } else {
    base = params.objA.trim() || 'everyday object';
  }

  // MODIFIER
  let mod: string;
  if (locks.layerMod) {
    mod = prevLayers.mod ?? '';
  } else {
    const candidates = [...lex.twists, ...LAYER_SUGGESTIONS.MODIFIER];
    const pool =
      mode === 'selective' && prevLayers.mod
        ? candidates.filter((candidate) => candidate !== prevLayers.mod)
        : candidates;
    mod = pickFrom(pool.length > 0 ? pool : candidates, modRng);
  }

  // DETAIL
  let detail: string;
  if (locks.layerDetail) {
    detail = prevLayers.detail ?? '';
  } else {
    const candidates = [...lex.details, ...LAYER_SUGGESTIONS.DETAIL];
    const pool =
      mode === 'selective' && prevLayers.detail
        ? candidates.filter((candidate) => candidate !== prevLayers.detail)
        : candidates;
    detail = pickFrom(pool.length > 0 ? pool : candidates, detRng);
  }

  // MATERIALS
  let materials: string;
  if (locks.layerMat) {
    materials = prevLayers.materials ?? '';
  } else {
    const combinedText = `${base} ${mod} ${detail}`;
    materials = extractMaterials(combinedText, params.theme, mainRng);
  }

  // EXHIBITION TITLE
  const adj = pickFrom(lex.adjectives, mainRng);
  const noun = pickFrom(lex.nouns, mainRng);
  const num = Math.floor(mainRng() * 19) + 1;
  const title = `${adj} ${noun} #${num}`;

  return {
    layers: { base, mod, detail, materials },
    title,
  };
}

export function buildCuratorPlaque(
  params: PlaqueParams,
  layers: PromptLayers,
  title: string,
  rng: () => number,
): CuratorPlaque {
  const lex = THEME_LEXICON[params.theme] ?? THEME_LEXICON.Bureaucracy;
  const themeObj =
    CONCEPTUAL_THEMES.find((t) => t.id === params.theme) ?? CONCEPTUAL_THEMES[0];
  const principleObj =
    CURATOR_PRINCIPLES.find((p) => p.id === params.principleId) ?? CURATOR_PRINCIPLES[0];

  const opener = pickFrom(lex.statementOpeners, rng);
  const closer = pickFrom(lex.statementClosers, rng);
  const materials = cleanClause(layers.materials) || pickFrom(lex.materials, rng);
  const principleName = params.lang === 'ru' ? principleObj.ru : principleObj.en;

  return {
    title,
    year: 2026,
    statement: `${opener} ${closer}`,
    materials,
    themeCode: themeObj.code,
    principleName,
    seed: params.seed,
  };
}
