import { useMemo, useState } from 'react';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { UI_STRINGS } from '../data/i18n';
import { FUSION_MODES } from '../data/suggestions';
import { OBJECT_CATEGORIES, searchObjects } from '../engine/catalog';
import { ModuleShell } from './ModuleShell';
import { IconClose, IconDice, IconSwap } from './Icons';

export function CrossBreedModule() {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m02);
  const locked = useAbsurdStore((s) => s.locks.objB);
  const crossBreed = useAbsurdStore((s) => s.crossBreed);
  const fusionMode = useAbsurdStore((s) => s.fusionMode);
  const catB = useAbsurdStore((s) => s.catB);
  const objB = useAbsurdStore((s) => s.objB);

  const [query, setQuery] = useState('');

  const t = UI_STRINGS[lang];

  const results = useMemo(
    () => (crossBreed ? searchObjects(query, catB, 80) : []),
    [crossBreed, query, catB]
  );

  return (
    <ModuleShell
      id="m02"
      code="M02"
      title={t.modules.m02}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m02')}
      active={crossBreed}
      locked={locked}
      onToggleLock={() => absurdStore.toggleLock('objB')}
      lockLabel={lang === 'ru' ? 'Закрепить' : 'Lock'}
      unlockLabel={lang === 'ru' ? 'Открепить' : 'Unlock'}
      headerActions={
        <button
          type="button"
          className="btn btn-xs btn-icon"
          onClick={() => absurdStore.randomObjB()}
          aria-label={t.crossBreed.randomB}
          title={t.crossBreed.randomB}
        >
          <IconDice size={13} />
        </button>
      }
    >
      <div className="field-row">
        <button
          type="button"
          id="btn-crossbreed-toggle"
          className={`btn btn-sm${crossBreed ? ' btn-accent' : ''}`}
          onClick={() => absurdStore.setCrossBreed(!crossBreed)}
          aria-pressed={crossBreed}
        >
          {crossBreed ? t.crossBreed.toggleOn : t.crossBreed.toggleOff}
        </button>

        <button
          type="button"
          id="btn-swap-objects"
          className="btn btn-sm"
          onClick={() => absurdStore.swapObjects()}
          aria-label={t.crossBreed.swap}
          title={t.crossBreed.swap}
        >
          <IconSwap size={13} />
          <span>{t.crossBreed.swap}</span>
        </button>
      </div>

      <div className="field-group">
        <span className="field-label">{t.crossBreed.fusionMode}</span>
        <div className="seg-group" role="group" aria-label={t.crossBreed.fusionMode}>
          {FUSION_MODES.map((mode) => {
            const active = fusionMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                className={`seg-btn${active ? ' active' : ''}`}
                onClick={() => absurdStore.setFusionMode(mode.id)}
                aria-pressed={active}
                title={lang === 'ru' ? mode.ru : mode.en}
              >
                {lang === 'ru' ? mode.shortRu : mode.shortEn}
              </button>
            );
          })}
        </div>
      </div>

      {crossBreed && (
        <div className="crossbreed-panel">
          <div className="field-group">
            <label htmlFor="obj-b-cat" className="field-label">
              {t.crossBreed.catB}
            </label>
            <select
              id="obj-b-cat"
              className="te-select"
              value={catB}
              onChange={(e) => absurdStore.setCatB(e.target.value)}
            >
              <option value="all">{t.objA.allCats}</option>
              {OBJECT_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'ru' ? cat.ru : cat.en} ({cat.count})
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <div className="field-label">
              <label htmlFor="obj-b-search">{t.crossBreed.searchB}</label>
              <span className="search-meta">
                {t.objA.resultsCount}: {results.length}
              </span>
            </div>
            <div className="search-wrap">
              <input
                id="obj-b-search"
                type="text"
                className="te-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.objA.searchPlaceholder}
                autoComplete="off"
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label={t.objA.clear}
                  title={t.objA.clear}
                >
                  <IconClose size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="catalog-list" role="listbox" aria-label={t.crossBreed.activeB}>
            {results.length === 0 ? (
              <div className="log-empty">0 {t.objA.resultsCount}</div>
            ) : (
              results.map((item) => {
                const isSelected = item.name === objB;
                const primary = lang === 'ru' ? item.ru : item.name;
                const secondary = lang === 'ru' ? item.name : item.ru;
                return (
                  <button
                    key={`${item.catId}:${item.name}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`catalog-item${isSelected ? ' selected' : ''}`}
                    onClick={() => absurdStore.setObjB(item.name)}
                  >
                    <span>{primary}</span>
                    <span className="catalog-sub">{secondary}</span>
                  </button>
                );
              })
            )}
          </div>

          <div className="field-group">
            <label htmlFor="obj-b-active" className="field-label">
              {t.crossBreed.activeB}
            </label>
            <input
              id="obj-b-active"
              type="text"
              className="te-input"
              value={objB}
              onChange={(e) => absurdStore.setObjB(e.target.value)}
              spellCheck={false}
            />
          </div>
        </div>
      )}
    </ModuleShell>
  );
}
