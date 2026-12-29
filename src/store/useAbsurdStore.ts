import { useSyncExternalStore } from 'react';
import { CURATOR_PRINCIPLES } from '../data/principles';
import { ASPECT_RATIOS, FUSION_MODES, FUSION_TEMPLATES, MJ_VERSIONS } from '../data/suggestions';
import { CONCEPTUAL_THEMES, THEME_LEXICON } from '../data/themes';
import { pickRandomObject } from '../engine/catalog';
import { compilePrompt, generateBatch, parseRecipeJson } from '../engine/compiler';
import { createSeedRng, generateRandomSeed, pickFrom } from '../engine/prng';
import { buildCuratorPlaque, synthesizeLayers } from '../engine/synthesizer';
import type {
  AbsurdRecipeV2,
  AbsurdState,
  AspectRatio,
  BatchEntry,
  CompiledPromptResult,
  FusionMode,
  HistoryEntry,
  LayerRole,
  LayoutMode,
  LockKey,
  LocksState,
  MidjourneyParams,
  MjVersion,
  ModuleId,
  RackConfig,
  ThemeMode,
  UiLang,
} from '../types/absurd';

const STORAGE_KEYS = {
  lang: 'absurd_v2_lang',
  theme: 'absurd_v2_theme',
  autoCopy: 'absurd_v2_autocopy',
  rack: 'absurd_v2_rack',
  mj: 'absurd_v2_mj',
  pinnedHistory: 'absurd_v2_pinned_history',
} as const;

const MODULE_IDS: readonly ModuleId[] = ['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08'];

const MAX_UNPINNED_HISTORY = 25;

export const ALL_LOCK_KEYS: LockKey[] = [
  'objA',
  'objB',
  'theme',
  'principle',
  'seed',
  'antiGravity',
  'params',
  'layerBase',
  'layerMod',
  'layerDetail',
  'layerMat',
];

const DEFAULT_MODULE_FLAGS: Record<ModuleId, boolean> = {
  m01: false,
  m02: false,
  m03: false,
  m04: false,
  m05: false,
  m06: false,
  m07: false,
  m08: false,
};

function createDefaultRack(): RackConfig {
  return {
    layout: '3col',
    collapsed: { ...DEFAULT_MODULE_FLAGS },
    hidden: { ...DEFAULT_MODULE_FLAGS },
    showPlaque: false,
  };
}

function createDefaultMj(): MidjourneyParams {
  return {
    version: '9',
    ar: '3:4',
    stylize: '150',
    chaos: '',
    weird: '',
    styleRaw: true,
    seedFlag: false,
    materialRealism: true,
    pureWhite: false,
    profiles: [],
    noTerms: 'cgi, 3d render, glowing, neon, sci-fi',
    customDirectives: '',
  };
}

function createDefaultLocks(): LocksState {
  return {
    objA: false,
    objB: false,
    theme: false,
    principle: false,
    seed: false,
    antiGravity: false,
    params: true,
    layerBase: false,
    layerMod: false,
    layerDetail: false,
    layerMat: false,
  };
}

function safeReadStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore quota or restricted storage errors.
  }
}

function loadLang(): UiLang {
  const val = safeReadStorage(STORAGE_KEYS.lang);
  return val === 'en' || val === 'ru' ? val : 'ru';
}

function loadThemeMode(): ThemeMode {
  const val = safeReadStorage(STORAGE_KEYS.theme);
  return val === 'light' || val === 'dark' ? val : 'dark';
}

function loadAutoCopy(): boolean {
  const val = safeReadStorage(STORAGE_KEYS.autoCopy);
  if (val === 'false' || val === '0') return false;
  if (val === 'true' || val === '1') return true;
  return true;
}

function mergeModuleFlags(raw: unknown): Record<ModuleId, boolean> {
  const out = { ...DEFAULT_MODULE_FLAGS };
  if (raw && typeof raw === 'object') {
    const rec = raw as Record<string, unknown>;
    for (const id of MODULE_IDS) {
      if (typeof rec[id] === 'boolean') {
        out[id] = rec[id];
      }
    }
  }
  return out;
}

function loadRack(): RackConfig {
  const fallback = createDefaultRack();
  const raw = safeReadStorage(STORAGE_KEYS.rack);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const layout: LayoutMode =
      parsed.layout === '3col' || parsed.layout === '2col' || parsed.layout === 'focus'
        ? parsed.layout
        : '3col';
    return {
      layout,
      collapsed: mergeModuleFlags(parsed.collapsed),
      hidden: mergeModuleFlags(parsed.hidden),
      showPlaque: Boolean(parsed.showPlaque),
    };
  } catch {
    return fallback;
  }
}

function loadMj(): MidjourneyParams {
  const fallback = createDefaultMj();
  const raw = safeReadStorage(STORAGE_KEYS.mj);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const version: MjVersion = MJ_VERSIONS.includes(parsed.version as MjVersion)
      ? (parsed.version as MjVersion)
      : fallback.version;
    const ar: AspectRatio = ASPECT_RATIOS.includes(parsed.ar as AspectRatio)
      ? (parsed.ar as AspectRatio)
      : fallback.ar;
    return {
      version,
      ar,
      stylize: typeof parsed.stylize === 'string' ? parsed.stylize : fallback.stylize,
      chaos: typeof parsed.chaos === 'string' ? parsed.chaos : fallback.chaos,
      weird: typeof parsed.weird === 'string' ? parsed.weird : fallback.weird,
      styleRaw: typeof parsed.styleRaw === 'boolean' ? parsed.styleRaw : fallback.styleRaw,
      seedFlag: typeof parsed.seedFlag === 'boolean' ? parsed.seedFlag : fallback.seedFlag,
      materialRealism:
        typeof parsed.materialRealism === 'boolean'
          ? parsed.materialRealism
          : fallback.materialRealism,
      pureWhite: typeof parsed.pureWhite === 'boolean' ? parsed.pureWhite : fallback.pureWhite,
      profiles: Array.isArray(parsed.profiles)
        ? parsed.profiles.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).map((p) => p.trim())
        : fallback.profiles,
      noTerms: typeof parsed.noTerms === 'string' ? parsed.noTerms : fallback.noTerms,
      customDirectives:
        typeof parsed.customDirectives === 'string'
          ? parsed.customDirectives
          : fallback.customDirectives,
    };
  } catch {
    return fallback;
  }
}

function loadPinnedHistory(): HistoryEntry[] {
  const raw = safeReadStorage(STORAGE_KEYS.pinnedHistory);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is HistoryEntry =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        typeof entry.id === 'string' &&
        typeof entry.promptFull === 'string' &&
        entry.pinned === true,
    );
  } catch {
    return [];
  }
}

function persistPinnedHistory(history: HistoryEntry[]): void {
  const pinned = history.filter((entry) => entry.pinned);
  safeWriteStorage(STORAGE_KEYS.pinnedHistory, JSON.stringify(pinned));
}

function persistRack(rack: RackConfig): void {
  safeWriteStorage(STORAGE_KEYS.rack, JSON.stringify(rack));
}

function persistMj(mj: MidjourneyParams): void {
  safeWriteStorage(STORAGE_KEYS.mj, JSON.stringify(mj));
}

function capHistory(entries: HistoryEntry[]): HistoryEntry[] {
  let unpinnedCount = 0;
  return entries.filter((entry) => {
    if (entry.pinned) return true;
    if (unpinnedCount < MAX_UNPINNED_HISTORY) {
      unpinnedCount++;
      return true;
    }
    return false;
  });
}

let historyCounter = 0;

function createHistoryEntry(next: AbsurdState): HistoryEntry {
  historyCounter++;
  return {
    id: `hist-${next.seed}-${next.nonce}-${historyCounter}`,
    createdAt: new Date().toISOString(),
    pinned: false,
    seed: next.seed,
    title: next.title,
    objA: next.objA,
    objB: next.crossBreed ? next.objB : null,
    crossBreed: next.crossBreed,
    fusionMode: next.fusionMode,
    theme: next.theme,
    principleId: next.principleId,
    antiGravity: next.antiGravity,
    layers: { ...next.layers },
    mj: { ...next.mj, profiles: [...next.mj.profiles] },
    promptBody: next.lastCompiledBody,
    promptFull: next.lastCompiledFull,
    plaque: { ...next.plaque },
  };
}

function computeBaseLayer(
  objA: string,
  objB: string,
  crossBreed: boolean,
  fusionMode: FusionMode,
): string {
  if (crossBreed && objB.trim()) {
    const fn = FUSION_TEMPLATES[fusionMode] ?? FUSION_TEMPLATES.hybrid;
    return fn(objA.trim().toLowerCase(), objB.trim().toLowerCase());
  }
  return objA.trim() || 'everyday object';
}

function rebuildPlaque(s: AbsurdState): AbsurdState['plaque'] {
  return buildCuratorPlaque(
    { seed: s.seed, theme: s.theme, principleId: s.principleId, lang: s.lang },
    s.layers,
    s.title,
    createSeedRng(s.seed, `plaque:${s.theme}:${s.principleId}:${s.nonce}`),
  );
}

function recompileFromState(s: AbsurdState, updatePlaque = true): {
  next: AbsurdState;
  compiled: CompiledPromptResult;
} {
  const compiled = compilePrompt({
    principleId: s.principleId,
    layers: s.layers,
    crossBreed: s.crossBreed,
    antiGravity: s.antiGravity,
    seed: s.seed,
    mj: s.mj,
  });
  const plaque = updatePlaque ? rebuildPlaque(s) : s.plaque;
  const next: AbsurdState = {
    ...s,
    plaque,
    lastCompiledBody: compiled.body,
    lastCompiledFull: compiled.fullPrompt,
    lastCompiledFlags: compiled.flags,
    promptOverride: null,
  };
  return { next, compiled };
}

function buildInitialState(): AbsurdState {
  const lang = loadLang();
  const themeMode = loadThemeMode();
  const autoCopy = loadAutoCopy();
  const rack = loadRack();
  const mj = loadMj();
  const pinnedHistory = loadPinnedHistory();
  const locks = createDefaultLocks();

  const seed = generateRandomSeed();
  const nonce = 1;
  const rng = createSeedRng(seed, `master_mutate:${nonce}`);
  const objA = pickRandomObject('all', 'Old Broom', rng).name;
  const objB = 'Wooden Airplane Propeller';
  const theme = pickFrom(CONCEPTUAL_THEMES, rng).id;
  const principleId = pickFrom(CURATOR_PRINCIPLES, rng).id;
  const antiGravity = rng() < 0.25;

  const { layers, title } = synthesizeLayers(
    {
      seed,
      theme,
      principleId,
      objA,
      objB,
      crossBreed: false,
      fusionMode: 'hybrid',
      locks,
    },
    'full',
    nonce,
  );

  const draft: AbsurdState = {
    lang,
    themeMode,
    autoCopy,
    rack,
    catA: 'all',
    objA,
    crossBreed: false,
    fusionMode: 'hybrid',
    catB: 'all',
    objB,
    theme,
    principleId,
    seed,
    nonce,
    antiGravity,
    layers,
    locks,
    mj,
    title,
    plaque: {
      title,
      year: 2026,
      statement: '',
      materials: layers.materials,
      themeCode: 'TH-01',
      principleName: '',
      seed,
    },
    lastCompiledBody: '',
    lastCompiledFull: '',
    lastCompiledFlags: [],
    promptOverride: null,
    history: [],
    batch: [],
    activeLogTab: 'history',
    lastCopyAt: 0,
    lastCopyLabel: '',
  };

  const { next } = recompileFromState(draft, true);
  const initialEntry = createHistoryEntry(next);
  next.history = capHistory([initialEntry, ...pinnedHistory]);
  return next;
}

const listeners = new Set<() => void>();
let state: AbsurdState = buildInitialState();

function emit(next: AbsurdState): void {
  state = next;
  for (const listener of listeners) {
    listener();
  }
}

export const absurdStore = {
  getState(): AbsurdState {
    return state;
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  compile(): CompiledPromptResult {
    const { next, compiled } = recompileFromState(state, true);
    emit(next);
    return compiled;
  },

  mutate(_options?: { copy?: boolean }): CompiledPromptResult {
    const nextNonce = state.nonce + 1;
    const nextSeed = state.locks.seed ? state.seed : generateRandomSeed();
    const rng = createSeedRng(nextSeed, `master_mutate:${nextNonce}`);

    const objA = state.locks.objA
      ? state.objA
      : pickRandomObject(state.catA, state.objA, rng).name;
    const objB =
      state.crossBreed && !state.locks.objB
        ? pickRandomObject(state.catB, objA, rng).name
        : state.objB;
    const theme = state.locks.theme ? state.theme : pickFrom(CONCEPTUAL_THEMES, rng).id;
    const principleId = state.locks.principle
      ? state.principleId
      : pickFrom(CURATOR_PRINCIPLES, rng).id;
    const antiGravity = state.locks.antiGravity ? state.antiGravity : rng() < 0.25;

    let mj = state.mj;
    if (!state.locks.params) {
      const ars: AspectRatio[] = ['3:4', '1:1', '9:16', '4:5', '2:3'];
      mj = { ...state.mj, ar: pickFrom(ars, rng) };
      persistMj(mj);
    }

    const { layers, title } = synthesizeLayers(
      {
        seed: nextSeed,
        theme,
        principleId,
        objA,
        objB,
        crossBreed: state.crossBreed,
        fusionMode: state.fusionMode,
        layers: state.layers,
        locks: state.locks,
      },
      'full',
      nextNonce,
    );

    const { next, compiled } = recompileFromState(
      {
        ...state,
        seed: nextSeed,
        nonce: nextNonce,
        objA,
        objB,
        theme,
        principleId,
        antiGravity,
        mj,
        layers,
        title,
      },
      true,
    );

    const entry = createHistoryEntry(next);
    next.history = capHistory([entry, ...state.history]);
    emit(next);
    return compiled;
  },

  regenUnlocked(_options?: { copy?: boolean }): CompiledPromptResult {
    const nextNonce = state.nonce + 1;
    const nextSeed = state.locks.seed ? state.seed : generateRandomSeed();

    const { layers, title } = synthesizeLayers(
      {
        seed: nextSeed,
        theme: state.theme,
        principleId: state.principleId,
        objA: state.objA,
        objB: state.objB,
        crossBreed: state.crossBreed,
        fusionMode: state.fusionMode,
        layers: state.layers,
        locks: state.locks,
      },
      'selective',
      nextNonce,
    );

    const { next, compiled } = recompileFromState(
      {
        ...state,
        seed: nextSeed,
        nonce: nextNonce,
        layers,
        title,
      },
      true,
    );

    const entry = createHistoryEntry(next);
    next.history = capHistory([entry, ...state.history]);
    emit(next);
    return compiled;
  },

  runBatch(count = 5): BatchEntry[] {
    const batch = generateBatch(state, count);
    emit({
      ...state,
      batch,
      activeLogTab: 'batch',
    });
    return batch;
  },

  setCatA(catId: string): void {
    emit({ ...state, catA: catId });
  },

  setCatB(catId: string): void {
    emit({ ...state, catB: catId });
  },

  setObjA(name: string): CompiledPromptResult {
    const objA = name;
    const layers = state.locks.layerBase
      ? state.layers
      : {
          ...state.layers,
          base: computeBaseLayer(objA, state.objB, state.crossBreed, state.fusionMode),
        };
    const { next, compiled } = recompileFromState({ ...state, objA, layers }, true);
    emit(next);
    return compiled;
  },

  setObjB(name: string): CompiledPromptResult {
    const objB = name;
    const layers =
      state.locks.layerBase || !state.crossBreed
        ? state.layers
        : {
            ...state.layers,
            base: computeBaseLayer(state.objA, objB, state.crossBreed, state.fusionMode),
          };
    const { next, compiled } = recompileFromState({ ...state, objB, layers }, true);
    emit(next);
    return compiled;
  },

  randomObjA(): CompiledPromptResult {
    const rng = createSeedRng(generateRandomSeed(), `randA:${state.nonce}`);
    const picked = pickRandomObject(state.catA, state.objA, rng);
    return this.setObjA(picked.name);
  },

  randomObjB(): CompiledPromptResult {
    const rng = createSeedRng(generateRandomSeed(), `randB:${state.nonce}`);
    const picked = pickRandomObject(state.catB, state.objB || state.objA, rng);
    return this.setObjB(picked.name);
  },

  swapObjects(): CompiledPromptResult {
    const nextObjA = state.objB;
    const nextObjB = state.objA;
    const nextCatA = state.catB;
    const nextCatB = state.catA;
    const layers = state.locks.layerBase
      ? state.layers
      : {
          ...state.layers,
          base: computeBaseLayer(nextObjA, nextObjB, state.crossBreed, state.fusionMode),
        };
    const { next, compiled } = recompileFromState(
      {
        ...state,
        objA: nextObjA,
        objB: nextObjB,
        catA: nextCatA,
        catB: nextCatB,
        layers,
      },
      true,
    );
    emit(next);
    return compiled;
  },

  setCrossBreed(enabled: boolean, mode?: FusionMode): CompiledPromptResult {
    const fusionMode =
      mode && FUSION_MODES.some((m) => m.id === mode) ? mode : state.fusionMode;
    const layers = state.locks.layerBase
      ? state.layers
      : {
          ...state.layers,
          base: computeBaseLayer(state.objA, state.objB, enabled, fusionMode),
        };
    const { next, compiled } = recompileFromState(
      { ...state, crossBreed: enabled, fusionMode, layers },
      true,
    );
    emit(next);
    return compiled;
  },

  setFusionMode(mode: FusionMode): CompiledPromptResult {
    const fusionMode = FUSION_MODES.some((m) => m.id === mode) ? mode : state.fusionMode;
    const layers =
      state.locks.layerBase || !state.crossBreed
        ? state.layers
        : {
            ...state.layers,
            base: computeBaseLayer(state.objA, state.objB, state.crossBreed, fusionMode),
          };
    const { next, compiled } = recompileFromState({ ...state, fusionMode, layers }, true);
    emit(next);
    return compiled;
  },

  setTheme(themeId: string): CompiledPromptResult {
    const theme = themeId in THEME_LEXICON ? themeId : state.theme;
    const { next, compiled } = recompileFromState({ ...state, theme }, true);
    emit(next);
    return compiled;
  },

  randomTheme(): CompiledPromptResult {
    const rng = createSeedRng(generateRandomSeed(), `randTheme:${state.nonce}`);
    const pool = CONCEPTUAL_THEMES.filter((t) => t.id !== state.theme);
    const picked = pickFrom(pool.length > 0 ? pool : CONCEPTUAL_THEMES, rng);
    return this.setTheme(picked.id);
  },

  setPrinciple(principleId: string): CompiledPromptResult {
    const valid = CURATOR_PRINCIPLES.some((p) => p.id === principleId)
      ? principleId
      : state.principleId;
    const { next, compiled } = recompileFromState({ ...state, principleId: valid }, true);
    emit(next);
    return compiled;
  },

  randomPrinciple(): CompiledPromptResult {
    const rng = createSeedRng(generateRandomSeed(), `randPrinciple:${state.nonce}`);
    const pool = CURATOR_PRINCIPLES.filter((p) => p.id !== state.principleId);
    const picked = pickFrom(pool.length > 0 ? pool : CURATOR_PRINCIPLES, rng);
    return this.setPrinciple(picked.id);
  },

  setLayer(role: LayerRole, value: string): CompiledPromptResult {
    const layers = { ...state.layers, [role]: value };
    const { next, compiled } = recompileFromState({ ...state, layers }, true);
    emit(next);
    return compiled;
  },

  setSeed(seed: number): CompiledPromptResult {
    const sanitized =
      Number.isFinite(seed) && seed >= 0 ? Math.floor(seed) : state.seed;
    const { next, compiled } = recompileFromState({ ...state, seed: sanitized }, true);
    emit(next);
    return compiled;
  },

  rerollSeed(): CompiledPromptResult {
    const seed = generateRandomSeed();
    const nonce = state.nonce + 1;
    const { next, compiled } = recompileFromState({ ...state, seed, nonce }, true);
    emit(next);
    return compiled;
  },

  setAntiGravity(enabled: boolean): CompiledPromptResult {
    const { next, compiled } = recompileFromState({ ...state, antiGravity: enabled }, false);
    emit(next);
    return compiled;
  },

  setMj(patch: Partial<MidjourneyParams>): CompiledPromptResult {
    const mj: MidjourneyParams = {
      ...state.mj,
      ...patch,
      profiles: patch.profiles
        ? patch.profiles.map((p) => p.trim()).filter(Boolean)
        : state.mj.profiles,
    };
    persistMj(mj);
    const { next, compiled } = recompileFromState({ ...state, mj }, false);
    emit(next);
    return compiled;
  },

  toggleProfile(profile: string): CompiledPromptResult {
    const code = profile.trim();
    if (!code) {
      return {
        body: state.lastCompiledBody,
        fullPrompt: state.lastCompiledFull,
        flags: state.lastCompiledFlags,
      };
    }
    const exists = state.mj.profiles.includes(code);
    const profiles = exists
      ? state.mj.profiles.filter((p) => p !== code)
      : [...state.mj.profiles, code];
    return this.setMj({ profiles });
  },

  addProfile(profile: string): CompiledPromptResult {
    const code = profile.trim().replace(/\s+/g, '');
    if (!code || state.mj.profiles.includes(code)) {
      return {
        body: state.lastCompiledBody,
        fullPrompt: state.lastCompiledFull,
        flags: state.lastCompiledFlags,
      };
    }
    return this.setMj({ profiles: [...state.mj.profiles, code] });
  },

  removeProfile(profile: string): CompiledPromptResult {
    const code = profile.trim();
    return this.setMj({ profiles: state.mj.profiles.filter((p) => p !== code) });
  },

  setPromptOverride(value: string | null): void {
    emit({ ...state, promptOverride: value });
  },

  toggleLock(key: LockKey): LocksState {
    const locks: LocksState = { ...state.locks, [key]: !state.locks[key] };
    emit({ ...state, locks });
    return locks;
  },

  setLock(key: LockKey, locked: boolean): LocksState {
    const locks: LocksState = { ...state.locks, [key]: locked };
    emit({ ...state, locks });
    return locks;
  },

  setAllLocks(locked: boolean): LocksState {
    const locks = {} as LocksState;
    for (const key of ALL_LOCK_KEYS) {
      locks[key] = locked;
    }
    emit({ ...state, locks });
    return locks;
  },

  keepParamsOnlyLocks(): LocksState {
    const locks = {} as LocksState;
    for (const key of ALL_LOCK_KEYS) {
      locks[key] = key === 'params';
    }
    emit({ ...state, locks });
    return locks;
  },

  restoreHistory(id: string): CompiledPromptResult | null {
    const entry = state.history.find((item) => item.id === id);
    if (!entry) return null;

    const draft: AbsurdState = {
      ...state,
      seed: entry.seed,
      title: entry.title,
      objA: entry.objA,
      objB: entry.objB ?? state.objB,
      crossBreed: entry.crossBreed,
      fusionMode: entry.fusionMode,
      theme: entry.theme,
      principleId: entry.principleId,
      antiGravity: entry.antiGravity,
      layers: { ...entry.layers },
      mj: { ...entry.mj, profiles: [...entry.mj.profiles] },
      plaque: { ...entry.plaque },
    };
    persistMj(draft.mj);
    const { next, compiled } = recompileFromState(draft, false);
    emit(next);
    return compiled;
  },

  togglePinHistory(id: string): void {
    const history = state.history.map((item) =>
      item.id === id ? { ...item, pinned: !item.pinned } : item,
    );
    persistPinnedHistory(history);
    emit({ ...state, history });
  },

  clearHistory(): void {
    const history = state.history.filter((item) => item.pinned);
    persistPinnedHistory(history);
    emit({ ...state, history });
  },

  setActiveLogTab(tab: 'history' | 'batch'): void {
    emit({ ...state, activeLogTab: tab });
  },

  setLang(lang: UiLang): void {
    safeWriteStorage(STORAGE_KEYS.lang, lang);
    const principleObj =
      CURATOR_PRINCIPLES.find((p) => p.id === state.principleId) ?? CURATOR_PRINCIPLES[0];
    emit({
      ...state,
      lang,
      plaque: {
        ...state.plaque,
        principleName: lang === 'ru' ? principleObj.ru : principleObj.en,
      },
    });
  },

  setThemeMode(mode: ThemeMode): void {
    safeWriteStorage(STORAGE_KEYS.theme, mode);
    emit({ ...state, themeMode: mode });
  },

  setAutoCopy(enabled: boolean): void {
    safeWriteStorage(STORAGE_KEYS.autoCopy, String(enabled));
    emit({ ...state, autoCopy: enabled });
  },

  toggleModuleCollapsed(id: ModuleId): void {
    const rack: RackConfig = {
      ...state.rack,
      collapsed: { ...state.rack.collapsed, [id]: !state.rack.collapsed[id] },
    };
    persistRack(rack);
    emit({ ...state, rack });
  },

  toggleModuleHidden(id: ModuleId): void {
    const rack: RackConfig = {
      ...state.rack,
      hidden: { ...state.rack.hidden, [id]: !state.rack.hidden[id] },
    };
    persistRack(rack);
    emit({ ...state, rack });
  },

  setLayout(layout: LayoutMode): void {
    const rack: RackConfig = { ...state.rack, layout };
    persistRack(rack);
    emit({ ...state, rack });
  },

  togglePlaque(): void {
    const rack: RackConfig = { ...state.rack, showPlaque: !state.rack.showPlaque };
    persistRack(rack);
    emit({ ...state, rack });
  },

  resetRack(): void {
    const rack = createDefaultRack();
    persistRack(rack);
    emit({ ...state, rack });
  },

  importRecipe(raw: string | AbsurdRecipeV2): { ok: boolean; error?: string } {
    const parsed = parseRecipeJson(raw);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    const r = parsed.recipe;
    const mj: MidjourneyParams = {
      ...r.mjOptions,
      profiles: [...r.mjOptions.profiles],
    };
    persistMj(mj);

    const draft: AbsurdState = {
      ...state,
      seed: r.seed,
      title: r.title,
      objA: r.baseObject,
      crossBreed: r.crossBreed,
      objB: r.crossBreedObject ?? state.objB,
      fusionMode: r.fusionMode ?? state.fusionMode,
      theme: r.theme,
      principleId: r.principle,
      antiGravity: r.antiGravity,
      layers: { ...r.layers },
      mj,
      plaque: { ...r.plaque },
    };

    const { next } = recompileFromState(draft, false);
    const entry = createHistoryEntry(next);
    next.history = capHistory([entry, ...state.history]);
    emit(next);
    return { ok: true };
  },

  markCopied(label = ''): void {
    emit({
      ...state,
      lastCopyAt: Date.now(),
      lastCopyLabel: label,
    });
  },
};

export function useAbsurdStore<T>(selector: (s: AbsurdState) => T): T {
  return useSyncExternalStore(
    absurdStore.subscribe,
    () => selector(state),
    () => selector(state),
  );
}
