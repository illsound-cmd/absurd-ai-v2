import { useMemo, useState } from 'react';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { UI_STRINGS } from '../data/i18n';
import { OBJECT_CATEGORIES, searchObjects } from '../engine/catalog';
import { ModuleShell } from './ModuleShell';
import { IconClose, IconDice } from './Icons';

export function ObjectAModule() {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m01);
  const locked = useAbsurdStore((s) => s.locks.objA);
  const catA = useAbsurdStore((s) => s.catA);
  const objA = useAbsurdStore((s) => s.objA);

  const [query, setQuery] = useState('');

  const t = UI_STRINGS[lang];

  const results = useMemo(
    () => searchObjects(query, catA, 80),
    [query, catA]
  );

  const handleRandom = () => {
    absurdStore.randomObjA();
  };

  return (
    <ModuleShell
      id="m01"
      code="M01"
      title={t.modules.m01}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m01')}
      active={Boolean(objA.trim())}
      locked={locked}
      onToggleLock={() => absurdStore.toggleLock('objA')}
      lockLabel={lang === 'ru' ? 'Закрепить' : 'Lock'}
      unlockLabel={lang === 'ru' ? 'Открепить' : 'Unlock'}
      headerActions={
        <button
          type="button"
          className="btn btn-xs btn-icon"
          onClick={handleRandom}
          aria-label="Random Object A"
          title="Random Object A"
        >
          <IconDice size={13} />
        </button>
      }
    >
      <div className="field-group">
        <label htmlFor="obj-a-cat" className="field-label">
          {t.objA.catLabel}
        </label>
        <select
          id="obj-a-cat"
          className="te-select"
          value={catA}
          onChange={(e) => absurdStore.setCatA(e.target.value)}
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
          <label htmlFor="obj-a-search">{t.objA.searchLabel}</label>
          <span className="search-meta">
            {t.objA.resultsCount}: {results.length}
          </span>
        </div>
        <div className="search-wrap">
          <input
            id="obj-a-search"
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

      <div className="catalog-list" role="listbox" aria-label={t.modules.m01}>
        {results.length === 0 ? (
          <div className="log-empty">0 {t.objA.resultsCount}</div>
        ) : (
          results.map((item) => {
            const isSelected = item.name === objA;
            const primary = lang === 'ru' ? item.ru : item.name;
            const secondary = lang === 'ru' ? item.name : item.ru;
            return (
              <button
                key={`${item.catId}:${item.name}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`catalog-item${isSelected ? ' selected' : ''}`}
                onClick={() => absurdStore.setObjA(item.name)}
              >
                <span>{primary}</span>
                <span className="catalog-sub">{secondary}</span>
              </button>
            );
          })
        )}
      </div>

      <div className="field-group">
        <label htmlFor="obj-a-active" className="field-label">
          {t.objA.activeLabel}
        </label>
        <input
          id="obj-a-active"
          type="text"
          className="te-input"
          value={objA}
          onChange={(e) => absurdStore.setObjA(e.target.value)}
          spellCheck={false}
        />
      </div>
    </ModuleShell>
  );
}
