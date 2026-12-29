import { useMemo, useState } from 'react';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { UI_STRINGS } from '../data/i18n';
import { CONCEPTUAL_THEMES } from '../data/themes';
import { ModuleShell } from './ModuleShell';
import { IconDice } from './Icons';

export function ThemeModule() {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m04);
  const locked = useAbsurdStore((s) => s.locks.theme);
  const theme = useAbsurdStore((s) => s.theme);

  const [gridOpen, setGridOpen] = useState(false);

  const t = UI_STRINGS[lang];

  const activeTheme = useMemo(
    () => CONCEPTUAL_THEMES.find((item) => item.id === theme) ?? CONCEPTUAL_THEMES[0],
    [theme]
  );

  return (
    <ModuleShell
      id="m04"
      code="M04"
      title={t.modules.m04}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m04')}
      active={Boolean(activeTheme)}
      locked={locked}
      onToggleLock={() => absurdStore.toggleLock('theme')}
      lockLabel={lang === 'ru' ? 'Закрепить' : 'Lock'}
      unlockLabel={lang === 'ru' ? 'Открепить' : 'Unlock'}
      headerActions={
        <button
          type="button"
          className="btn btn-xs btn-icon"
          onClick={() => absurdStore.randomTheme()}
          aria-label="Random theme"
          title="Random theme"
        >
          <IconDice size={13} />
        </button>
      }
    >
      <div className="field-group">
        <div className="field-row">
          <label htmlFor="theme-select" className="sr-only">
            {t.modules.m04}
          </label>
          <select
            id="theme-select"
            className="te-select"
            value={theme}
            onChange={(e) => absurdStore.setTheme(e.target.value)}
          >
            {CONCEPTUAL_THEMES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.code} // {lang === 'ru' ? item.ru : item.en}
              </option>
            ))}
          </select>

          <button
            type="button"
            id="btn-theme-grid"
            className={`btn btn-sm${gridOpen ? ' btn-active' : ''}`}
            onClick={() => setGridOpen((prev) => !prev)}
            aria-expanded={gridOpen}
            aria-controls="themes-matrix"
          >
            {gridOpen ? t.theme.hideGrid : t.theme.toggleGrid}
          </button>
        </div>
      </div>

      {gridOpen && (
        <div id="themes-matrix" className="themes-grid" role="group" aria-label={t.modules.m04}>
          {CONCEPTUAL_THEMES.map((item) => {
            const active = item.id === theme;
            return (
              <button
                key={item.id}
                type="button"
                className={`theme-btn${active ? ' active' : ''}`}
                onClick={() => absurdStore.setTheme(item.id)}
                aria-pressed={active}
                title={lang === 'ru' ? item.cueRu : item.cueEn}
              >
                <span className="theme-code">{item.code}</span>
                <span>{lang === 'ru' ? item.ru : item.en}</span>
              </button>
            );
          })}
        </div>
      )}

      {activeTheme && (
        <div className="rule-preview">
          <strong>{t.theme.cuePrefix}:</strong> {lang === 'ru' ? activeTheme.cueRu : activeTheme.cueEn}
        </div>
      )}
    </ModuleShell>
  );
}
