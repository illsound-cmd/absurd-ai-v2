export type UiLang = 'ru' | 'en';
export type ThemeMode = 'dark' | 'light';
export type LayoutMode = '3col' | '2col' | 'focus';

export type ModuleId = 'm01' | 'm02' | 'm03' | 'm04' | 'm05' | 'm06' | 'm07' | 'm08';

export type FusionMode = 'hybrid' | 'grafted' | 'inside' | 'made_of' | 'balanced';

export type MjVersion = '9' | '8.2' | '7' | '6.1' | 'niji 6';

export type AspectRatio = '3:4' | '1:1' | '9:16' | '4:5' | '16:9' | '2:3' | '3:2';

export interface RawObjectDb {
  categories: Array<{ id: string; en: string; ru: string }>;
  items: Array<[string, string, number]>;
}

export interface ObjectCategory {
  id: string;
  en: string;
  ru: string;
  index: number;
  count: number;
}

export interface ReadyMadeObject {
  name: string;
  ru: string;
  enLower: string;
  ruLower: string;
  catIdx: number;
  catId: string;
  category: string;
  categoryRu: string;
}

export interface CuratorPrinciple {
  id: string;
  en: string;
  ru: string;
  promptRule: string;
}

export interface ConceptualTheme {
  id: string;
  code: string;
  en: string;
  ru: string;
  cueEn: string;
  cueRu: string;
}

export interface ThemeLexiconEntry {
  nouns: string[];
  adjectives: string[];
  twists: string[];
  details: string[];
  materials: string[];
  statementOpeners: string[];
  statementClosers: string[];
}

export type LayerRole = 'base' | 'mod' | 'detail' | 'materials';

export interface PromptLayers {
  base: string;
  mod: string;
  detail: string;
  materials: string;
}

export type LockKey =
  | 'objA'
  | 'objB'
  | 'theme'
  | 'principle'
  | 'seed'
  | 'antiGravity'
  | 'params'
  | 'layerBase'
  | 'layerMod'
  | 'layerDetail'
  | 'layerMat';

export type LocksState = Record<LockKey, boolean>;

export interface MidjourneyParams {
  version: MjVersion;
  ar: AspectRatio;
  stylize: string;
  chaos: string;
  weird: string;
  styleRaw: boolean;
  seedFlag: boolean;
  materialRealism: boolean;
  pureWhite: boolean;
  profiles: string[];
  noTerms: string;
  customDirectives: string;
}

export interface CuratorPlaque {
  title: string;
  year: number;
  statement: string;
  materials: string;
  themeCode: string;
  principleName: string;
  seed: number;
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  pinned: boolean;
  seed: number;
  title: string;
  objA: string;
  objB: string | null;
  crossBreed: boolean;
  fusionMode: FusionMode;
  theme: string;
  principleId: string;
  antiGravity: boolean;
  layers: PromptLayers;
  mj: MidjourneyParams;
  promptBody: string;
  promptFull: string;
  plaque: CuratorPlaque;
}

export interface BatchEntry {
  id: string;
  index: number;
  seed: number;
  title: string;
  objA: string;
  objB: string | null;
  theme: string;
  principleId: string;
  promptBody: string;
  promptFull: string;
}

export interface RackConfig {
  layout: LayoutMode;
  collapsed: Record<ModuleId, boolean>;
  hidden: Record<ModuleId, boolean>;
  showPlaque: boolean;
}

export interface AbsurdRecipeV2 {
  schema: 'absurd-ai/recipe/v2';
  createdAt: string;
  seed: number;
  title: string;
  baseObject: string;
  crossBreed: boolean;
  crossBreedObject: string | null;
  fusionMode: FusionMode | null;
  theme: string;
  principle: string;
  antiGravity: boolean;
  layers: PromptLayers;
  mjOptions: MidjourneyParams;
  plaque: CuratorPlaque;
  promptBody: string;
  midjourneyPrompt: string;
}

export interface CompiledPromptResult {
  body: string;
  fullPrompt: string;
  flags: string[];
}

export interface AbsurdStats {
  objects: number;
  categories: number;
  principles: number;
  themes: number;
  fusionModes: number;
  historyCount: number;
  batchCount: number;
}

export interface AbsurdState {
  lang: UiLang;
  themeMode: ThemeMode;
  autoCopy: boolean;
  rack: RackConfig;

  catA: string;
  objA: string;
  crossBreed: boolean;
  fusionMode: FusionMode;
  catB: string;
  objB: string;

  theme: string;
  principleId: string;
  seed: number;
  nonce: number;
  antiGravity: boolean;

  layers: PromptLayers;
  locks: LocksState;
  mj: MidjourneyParams;

  title: string;
  plaque: CuratorPlaque;
  lastCompiledBody: string;
  lastCompiledFull: string;
  lastCompiledFlags: string[];
  promptOverride: string | null;

  history: HistoryEntry[];
  batch: BatchEntry[];
  activeLogTab: 'history' | 'batch';

  lastCopyAt: number;
  lastCopyLabel: string;
}

export interface AbsurdHeadlessAPI {
  version: string;
  getState: () => AbsurdState;
  mutate: (options?: { copy?: boolean }) => CompiledPromptResult;
  regenUnlocked: (options?: { copy?: boolean }) => CompiledPromptResult;
  batch: (count?: number) => BatchEntry[];
  compile: () => CompiledPromptResult;
  setObjectA: (name: string) => CompiledPromptResult;
  setObjectB: (name: string) => CompiledPromptResult;
  setCrossBreed: (enabled: boolean, mode?: FusionMode) => CompiledPromptResult;
  setPrinciple: (principleId: string) => CompiledPromptResult;
  setTheme: (themeId: string) => CompiledPromptResult;
  setLayer: (role: LayerRole, value: string) => CompiledPromptResult;
  setLock: (key: LockKey, locked: boolean) => LocksState;
  setMJ: (patch: Partial<MidjourneyParams>) => CompiledPromptResult;
  searchObjects: (query: string, catId?: string, limit?: number) => ReadyMadeObject[];
  exportRecipe: () => AbsurdRecipeV2;
  importRecipe: (raw: string | AbsurdRecipeV2) => { ok: boolean; error?: string };
  getStats: () => AbsurdStats;
}

declare global {
  interface Window {
    ABSURD_AI?: AbsurdHeadlessAPI;
  }
}
