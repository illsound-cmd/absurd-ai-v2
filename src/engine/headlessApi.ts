import { CURATOR_PRINCIPLES } from '../data/principles';
import { FUSION_MODES } from '../data/suggestions';
import { CONCEPTUAL_THEMES } from '../data/themes';
import { absurdStore } from '../store/useAbsurdStore';
import type { AbsurdHeadlessAPI } from '../types/absurd';
import { OBJECT_CATEGORIES, READY_MADE_OBJECTS, searchObjects } from './catalog';
import { buildRecipeJson } from './compiler';

export function registerHeadlessApi(): AbsurdHeadlessAPI {
  const api: AbsurdHeadlessAPI = {
    version: '2.0.0',
    getState: () => absurdStore.getState(),
    mutate: (options) => absurdStore.mutate(options),
    regenUnlocked: (options) => absurdStore.regenUnlocked(options),
    batch: (count) => absurdStore.runBatch(count),
    compile: () => absurdStore.compile(),
    setObjectA: (name) => absurdStore.setObjA(name),
    setObjectB: (name) => absurdStore.setObjB(name),
    setCrossBreed: (enabled, mode) => absurdStore.setCrossBreed(enabled, mode),
    setPrinciple: (principleId) => absurdStore.setPrinciple(principleId),
    setTheme: (themeId) => absurdStore.setTheme(themeId),
    setLayer: (role, value) => absurdStore.setLayer(role, value),
    setLock: (key, locked) => absurdStore.setLock(key, locked),
    setMJ: (patch) => absurdStore.setMj(patch),
    searchObjects: (query, catId, limit) => searchObjects(query, catId, limit),
    exportRecipe: () => buildRecipeJson(absurdStore.getState()),
    importRecipe: (raw) => absurdStore.importRecipe(raw),
    getStats: () => {
      const s = absurdStore.getState();
      return {
        objects: READY_MADE_OBJECTS.length,
        categories: OBJECT_CATEGORIES.length,
        principles: CURATOR_PRINCIPLES.length,
        themes: CONCEPTUAL_THEMES.length,
        fusionModes: FUSION_MODES.length,
        historyCount: s.history.length,
        batchCount: s.batch.length,
      };
    },
  };

  if (typeof window !== 'undefined') {
    window.ABSURD_AI = api;
  }

  return api;
}
