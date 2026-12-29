# ABSURD.AI v2

Ultraminimalistic **Swiss International Typographic Style × Teenage Engineering Field System** modular conceptual art & Midjourney v9 prompt synthesizer.

- **Live Web App (GitHub Pages):** https://illsound-cmd.github.io/absurd-ai-v2/
- **Strict 3-Color Palette:** Achromatic Ground + Achromatic Ink/Hairlines + International Signal Orange (`#FF4400`). Zero green, yellow, blue, or purple hues anywhere in the interface.
- **Themes & Languages:** Dark / Light hardware modes (`absurd_v2_theme`, zero-FOUC boot) and full bilingual **RU / EN** localization (`absurd_v2_lang`).

---

## Modular Rack (`M00`–`M08`)

Switch layouts (`3C` / `2C` / `1C Focus`), hide/show individual modules (`M01`–`M08`), or collapse panels directly from the hairline Rack Bar.

- **`M00` Prompt Stage & Curator Plaque** — Editable compiled prompt readout, live character & flag counters, copy status pill, `COPY FULL` / `TEXT ONLY` / `COPY MD`, active patch telemetry tags, and toggleable museum **Curator Statement Plaque** (`title`, `TH-XX`, materials, exhibition statement, seed).
- **`M01` Primary Object (A)** — **2,569 bilingual EN/RU ready-made objects** across **20 categories** with category filter, instant EN/RU search, dice reroll, custom override input, and lock switch.
- **`M02` Cross-Breed (A × B)** — Toggleable dual-object synthesis with **5 fusion modes** (`hybrid`, `grafted`, `inside`, `made_of`, `balanced`), `SWAP A↔B`, independent Object B search/catalog, and lock.
- **`M03` Curator Principles (20)** — Compact 2-column Swiss matrix of 20 strictly visual mutation principles with live `RULE:` preview strip and lock.
- **`M04` Conceptual Themes (15)** — `TH-01`–`TH-15` themes with expandable quick-select grid, thematic cue strip, lexicon twists/details/materials, and lock.
- **`M05` Stage 2 Component Layers** — 4 individually lockable patch cards (`BASE`, `MODIFIER // TWIST`, `DETAIL // FINISH`, `MATERIALS`), contextual quick-swap chips combining theme lexicon + global suggestions, and selective `RESYNTH UNLOCKED`.
- **`M06` Seed (Mulberry32) & Physics** — Deterministic `Mulberry32` + FNV-1a PRNG seed control (identical seed/nonce yields identical synthesis), **Anti-Gravity (`ZERO-G`)** toggle, and 3-button Lock Matrix (`LOCK ALL`, `UNLOCK ALL`, `PARAMS ONLY`).
- **`M07` Midjourney Parameters Rack** — Segmented `--v` (`9`, `8.2`, `7`, `6.1`, `niji 6`), `--ar` grid (`3:4`, `1:1`, `9:16`, `4:5`, `16:9`, `2:3`, `3:2`), `--s` / `--c` / `--w`, 2×2 toggles (`--STYLE RAW`, `--SEED FLAG`, `MATERIAL REALISM`, `WHITE MINIMALISM`), toggleable `--p` profile chips (`ram8l3l`, `a96bwng`, `22wydg9` + custom add/remove), `--no` negative terms, and custom directives. Default locked.
- **`M08` Archive & Batch ×5** — Dual tabs for **History** (pin entries, restore full state, quick copy, clear unpinned) and **Batch ×5** (single-source compiler preserving `--c`, `--w`, `--p`, `--seed`; `COPY ALL`; `EXPORT .TXT`).
- **Transport Dock** — Fixed bottom Teenage Engineering actuator bar with Signal Orange `MUTATE` (`Space`), `COPY` (`C`), `REGEN` (`R`), `BATCH ×5` (`B`), `AUTO-COPY` toggle, and live lock counter (`X/11`).

## Recipes & Export

- **Import / Export JSON** (`schema: "absurd-ai/recipe/v2"`) containing seed, objects, cross-breed mode, theme, principle, layers, Midjourney flags, curator plaque, and compiled prompts.
- **Markdown Exhibition Card** copy (`COPY MD`) and **Batch `.txt`** export.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Mutate unlocked modules (+ auto-copy) |
| `R` | Resynthesize unlocked layers under current seed/nonce |
| `B` | Generate Batch ×5 prompts |
| `C` | Copy active compiled prompt |
| `L` | Toggle UI language (`RU` / `EN`) |
| `T` | Toggle theme (`Dark` / `Light`) |
| `?` | Open Shortcuts & Headless API modal |
| `Esc` | Close modal |

## Headless JS API (`window.ABSURD_AI`)

```js
window.ABSURD_AI.getStats();
window.ABSURD_AI.setObjectA('Old Broom');
window.ABSURD_AI.setCrossBreed(true, 'balanced');
window.ABSURD_AI.setPrinciple('dysfunctional_utility');
window.ABSURD_AI.setTheme('Bureaucracy');
window.ABSURD_AI.setMJ({ version: '9', profiles: ['ram8l3l', 'a96bwng'] });
window.ABSURD_AI.mutate({ copy: false });
window.ABSURD_AI.batch(5);
window.ABSURD_AI.exportRecipe();
```

## Local Development

```bash
npm install
npm run test:engine
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Architecture

- `src/types/absurd.ts` — Shared TypeScript contract
- `src/data/` — Verbatim 2,569-entry `objectsDb.json`, 20 principles, 15 themes + lexicon, suggestions, RU/EN `i18n.ts`
- `src/engine/` — Pure deterministic `prng.ts`, `catalog.ts`, `synthesizer.ts`, single-source `compiler.ts`, `headlessApi.ts`
- `src/store/useAbsurdStore.ts` — Zero-dependency `useSyncExternalStore` state & `localStorage` persistence
- `src/styles/` — Strict 3-color `tokens.css`, `chassis.css`, `modules.css`
- `src/components/` — Modular hardware panels (`M00`–`M08`), `TopHeader`, `MutateDock`, `ShortcutsModal`, `ModuleShell`, `Icons`
- `scripts/test-engine.ts` — Engine assertion suite executed in CI before deploy
