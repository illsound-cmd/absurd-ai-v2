import assert from 'node:assert/strict';
import { CURATOR_PRINCIPLES } from '../src/data/principles';
import { FUSION_MODES, FUSION_TEMPLATES } from '../src/data/suggestions';
import { CONCEPTUAL_THEMES, THEME_LEXICON } from '../src/data/themes';
import {
  findObjectByName,
  OBJECT_CATEGORIES,
  READY_MADE_OBJECTS,
  searchObjects,
} from '../src/engine/catalog';
import {
  buildMarkdownCard,
  buildRecipeJson,
  compilePrompt,
  generateBatch,
  parseRecipeJson,
} from '../src/engine/compiler';
import { registerHeadlessApi } from '../src/engine/headlessApi';
import { createSeedRng } from '../src/engine/prng';
import { buildCuratorPlaque, synthesizeLayers } from '../src/engine/synthesizer';
import { ALL_LOCK_KEYS, absurdStore } from '../src/store/useAbsurdStore';
import type { FusionMode } from '../src/types/absurd';

// 1. Catalog & dataset counts
assert.equal(READY_MADE_OBJECTS.length, 2569, 'Expected exactly 2,569 ready-made objects');
assert.equal(OBJECT_CATEGORIES.length, 20, 'Expected exactly 20 object categories');
const categorySum = OBJECT_CATEGORIES.reduce((sum, cat) => sum + cat.count, 0);
assert.equal(categorySum, 2569, 'Sum of category counts must equal 2,569');
assert.equal(CURATOR_PRINCIPLES.length, 20, 'Expected exactly 20 curator principles');
assert.equal(CONCEPTUAL_THEMES.length, 15, 'Expected exactly 15 conceptual themes');
for (const theme of CONCEPTUAL_THEMES) {
  assert.ok(THEME_LEXICON[theme.id], `Missing THEME_LEXICON entry for ${theme.id}`);
}
assert.equal(FUSION_MODES.length, 5, 'Expected 5 fusion modes');

// 2. EN & RU search
const ruIronHits = searchObjects('утюг');
assert.ok(ruIronHits.length >= 1, 'Russian search for "утюг" must return hits');
assert.ok(
  ruIronHits.some((item) => item.ruLower.includes('утюг')),
  'Russian search results must contain "утюг"',
);

const enSamovarHits = searchObjects('samovar');
assert.ok(enSamovarHits.length >= 1, 'English search for "samovar" must return hits');
assert.ok(
  enSamovarHits.some((item) => item.enLower.includes('samovar')),
  'English search results must contain "samovar"',
);

assert.ok(findObjectByName('Brass Samovar'), 'findObjectByName should find Brass Samovar');

// 3. Deterministic Mulberry32 synthesis for identical seed/nonce/params
const baseParams = {
  seed: 424242,
  theme: 'Bureaucracy',
  principleId: 'dysfunctional_utility',
  objA: 'Brass Samovar',
  objB: 'Typewriter',
  crossBreed: false,
  fusionMode: 'hybrid' as FusionMode,
};
const synthA = synthesizeLayers(baseParams, 'full', 1);
const synthB = synthesizeLayers(baseParams, 'full', 1);
assert.deepEqual(synthA, synthB, 'Identical seed/nonce/params must produce identical output');

// 4. Different output on incremented nonce
const synthNextNonce = synthesizeLayers(baseParams, 'full', 2);
assert.notDeepEqual(
  synthA,
  synthNextNonce,
  'Incrementing nonce must yield a different synthesis result',
);

// 5. Cross-breed fusion templates for all 5 modes
const modes: FusionMode[] = ['hybrid', 'grafted', 'inside', 'made_of', 'balanced'];
for (const mode of modes) {
  const fused = FUSION_TEMPLATES[mode](
    baseParams.objA.toLowerCase(),
    baseParams.objB.toLowerCase(),
  );
  assert.ok(
    fused.includes('brass samovar') && fused.includes('typewriter'),
    `Mode ${mode} missing operands`,
  );
  const res = synthesizeLayers(
    { ...baseParams, crossBreed: true, fusionMode: mode },
    'full',
    7,
  );
  assert.equal(res.layers.base, fused, `synthesizeLayers must apply ${mode} fusion template`);
}

// 6. compilePrompt single-source check with --p, --c, --w, --seed, --niji 6, --no
const compiled = compilePrompt({
  principleId: 'scale_inversion',
  layers: {
    base: 'Brass Samovar',
    mod: 'encased in raw concrete',
    detail: 'stamped brass plate',
    materials: 'brass, concrete',
  },
  crossBreed: false,
  antiGravity: true,
  seed: 777123,
  mj: {
    version: 'niji 6',
    ar: '4:5',
    stylize: '250',
    chaos: '15',
    weird: '250',
    styleRaw: true,
    seedFlag: true,
    materialRealism: true,
    pureWhite: false,
    profiles: ['ram8l3l', 'a96bwng'],
    noTerms: 'cgi, neon',
    customDirectives: '50mm macro lens',
  },
});
assert.ok(compiled.fullPrompt.includes('--ar 4:5'), 'Missing --ar 4:5');
assert.ok(compiled.fullPrompt.includes('--niji 6'), 'Missing --niji 6');
assert.ok(!compiled.fullPrompt.includes('--v niji 6'), 'Must not emit --v niji 6');
assert.ok(compiled.fullPrompt.includes('--style raw'), 'Missing --style raw');
assert.ok(compiled.fullPrompt.includes('--s 250'), 'Missing --s 250');
assert.ok(compiled.fullPrompt.includes('--c 15'), 'Missing --c 15');
assert.ok(compiled.fullPrompt.includes('--w 250'), 'Missing --w 250');
assert.ok(compiled.fullPrompt.includes('--p ram8l3l a96bwng'), 'Missing --p profiles');
assert.ok(compiled.fullPrompt.includes('--seed 777123'), 'Missing --seed');
assert.ok(compiled.fullPrompt.includes('--no cgi, neon'), 'Missing --no');
assert.ok(compiled.body.includes('anti-gravity'), 'Missing anti-gravity clause');
assert.ok(compiled.body.includes('50mm macro lens'), 'Missing custom directive');

// 7. Curator Plaque completeness
const plaque = buildCuratorPlaque(
  { seed: 424242, theme: 'Bureaucracy', principleId: 'dysfunctional_utility', lang: 'en' },
  synthA.layers,
  synthA.title,
  createSeedRng(424242, 'plaque-test'),
);
assert.ok(plaque.title.trim().length > 0, 'Plaque title must be non-empty');
assert.ok(plaque.statement.trim().length > 0, 'Plaque statement must be non-empty');
assert.ok(plaque.materials.trim().length > 0, 'Plaque materials must be non-empty');
assert.equal(plaque.themeCode, 'TH-01', 'Bureaucracy themeCode must be TH-01');
assert.equal(plaque.year, 2026, 'Plaque year must be 2026');

// 8. Store defaults + lock preservation on mutate()
const init = absurdStore.getState();
assert.ok(init.lastCompiledFull.length > 0, 'Store must initialize with a compiled prompt');
assert.ok(init.plaque.statement.length > 0, 'Store must initialize with a curator plaque');
assert.equal(init.history.length, 1, 'Store must initialize with 1 history entry');
assert.equal(init.locks.params, true, 'params lock must default to true');

absurdStore.setObjA('Steam Iron');
absurdStore.setTheme('Eco-Anxiety');
absurdStore.setLayer('base', 'Custom Sealed Steam Iron');
absurdStore.setLock('objA', true);
absurdStore.setLock('theme', true);
absurdStore.setLock('layerBase', true);
absurdStore.setLock('seed', false);

const beforeMutate = absurdStore.getState();
absurdStore.mutate({ copy: false });
const afterMutate = absurdStore.getState();

assert.equal(afterMutate.objA, 'Steam Iron', 'Locked objA must not change on mutate()');
assert.equal(afterMutate.theme, 'Eco-Anxiety', 'Locked theme must not change on mutate()');
assert.equal(
  afterMutate.layers.base,
  'Custom Sealed Steam Iron',
  'Locked layerBase must not change on mutate()',
);
assert.ok(afterMutate.seed !== beforeMutate.seed || afterMutate.nonce > beforeMutate.nonce);

// 9. generateBatch count 5, distinctness, and preservation of --c, --w, --p, --seed
absurdStore.setAllLocks(false);
absurdStore.setMj({
  chaos: '15',
  weird: '250',
  profiles: ['ram8l3l', 'a96bwng'],
  seedFlag: true,
});
const batch = generateBatch(absurdStore.getState(), 5);
assert.equal(batch.length, 5, 'Batch must generate exactly 5 entries');
const uniqueObjA = new Set(batch.map((item) => item.objA));
assert.equal(uniqueObjA.size, 5, 'Unlocked batch items must have distinct objA values');
for (const entry of batch) {
  assert.ok(entry.promptFull.includes('--c 15'), 'Batch prompt must preserve --c 15');
  assert.ok(entry.promptFull.includes('--w 250'), 'Batch prompt must preserve --w 250');
  assert.ok(
    entry.promptFull.includes('--p ram8l3l a96bwng'),
    'Batch prompt must preserve --p profiles',
  );
  assert.ok(
    entry.promptFull.includes(`--seed ${entry.seed}`),
    'Batch prompt must preserve --seed',
  );
}

// 10. buildRecipeJson + parseRecipeJson + importRecipe round-trip
absurdStore.setCrossBreed(true, 'inside');
absurdStore.setObjA('Brass Samovar');
absurdStore.setObjB('Steam Iron');
const exported = buildRecipeJson(absurdStore.getState());
assert.equal(exported.schema, 'absurd-ai/recipe/v2');
const serialized = JSON.stringify(exported);
const parsed = parseRecipeJson(serialized);
assert.equal(parsed.ok, true, 'parseRecipeJson must accept exported recipe');
assert.equal(parseRecipeJson('{bad json').ok, false, 'parseRecipeJson must reject bad JSON');
assert.equal(
  parseRecipeJson({ ...exported, schema: 'wrong' as 'absurd-ai/recipe/v2' }).ok,
  false,
  'parseRecipeJson must reject wrong schema',
);

const mdCard = buildMarkdownCard(absurdStore.getState());
assert.ok(mdCard.includes(`#${exported.seed}`), 'Markdown card must include seed');
assert.ok(mdCard.includes('```text'), 'Markdown card must include fenced prompt');

absurdStore.setObjA('Old Broom');
absurdStore.setCrossBreed(false);
const importResult = absurdStore.importRecipe(serialized);
assert.equal(importResult.ok, true, 'importRecipe must succeed for valid recipe JSON');
const afterImport = absurdStore.getState();
assert.equal(afterImport.objA, 'Brass Samovar', 'importRecipe must restore objA');
assert.equal(afterImport.objB, 'Steam Iron', 'importRecipe must restore objB');
assert.equal(afterImport.crossBreed, true, 'importRecipe must restore crossBreed');
assert.equal(afterImport.fusionMode, 'inside', 'importRecipe must restore fusionMode');
assert.equal(afterImport.seed, exported.seed, 'importRecipe must restore seed');

// 11. swapObjects, keepParamsOnlyLocks, togglePinHistory + clearHistory
absurdStore.swapObjects();
assert.equal(absurdStore.getState().objA, 'Steam Iron', 'swapObjects must swap objA');
assert.equal(absurdStore.getState().objB, 'Brass Samovar', 'swapObjects must swap objB');

absurdStore.setAllLocks(true);
const paramsOnly = absurdStore.keepParamsOnlyLocks();
for (const key of ALL_LOCK_KEYS) {
  assert.equal(
    paramsOnly[key],
    key === 'params',
    `keepParamsOnlyLocks should leave only params locked (key=${key})`,
  );
}

absurdStore.mutate({ copy: false });
const pinnedId = absurdStore.getState().history[0].id;
absurdStore.togglePinHistory(pinnedId);
absurdStore.clearHistory();
const remainingHistory = absurdStore.getState().history;
assert.equal(remainingHistory.length, 1, 'clearHistory must retain only pinned entries');
assert.equal(remainingHistory[0].id, pinnedId, 'Pinned entry must survive clearHistory');

// 12. Headless API wiring smoke test (Node safe)
const api = registerHeadlessApi();
const stats = api.getStats();
assert.equal(stats.objects, 2569);
assert.equal(stats.categories, 20);
assert.equal(stats.principles, 20);
assert.equal(stats.themes, 15);
assert.equal(stats.fusionModes, 5);

console.log('ABSURD.AI v2 engine tests passed:', stats);
