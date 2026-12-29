import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import type { LayoutMode, ModuleId } from '../types/absurd';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { UI_STRINGS } from '../data/i18n';
import { READY_MADE_OBJECTS } from '../engine/catalog';
import { CURATOR_PRINCIPLES } from '../data/principles';
import { CONCEPTUAL_THEMES } from '../data/themes';
import { buildRecipeJson } from '../engine/compiler';
import {
  IconDownload,
  IconKeyboard,
  IconMoon,
  IconSun,
  IconUpload,
} from './Icons';

export interface TopHeaderProps {
  onCopy: (text: string, label?: string) => void;
  onNotify: (msg: string) => void;
  onOpenShortcuts: () => void;
}

const MODULE_IDS: ModuleId[] = ['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08'];

const LAYOUT_OPTIONS: Array<{ id: LayoutMode; code: string }> = [
  { id: '3col', code: '3C' },
  { id: '2col', code: '2C' },
  { id: 'focus', code: '1C' },
];

export function TopHeader({ onCopy: _onCopy, onNotify, onOpenShortcuts }: TopHeaderProps) {
  const lang = useAbsurdStore((s) => s.lang);
  const themeMode = useAbsurdStore((s) => s.themeMode);
  const rack = useAbsurdStore((s) => s.rack);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = UI_STRINGS[lang];
  const anyHiddenOrCollapsed = MODULE_IDS.some(
    (id) => rack.hidden[id] || rack.collapsed[id]
  );

  const statsLine = t.topbar.statsFormat
    .replace('{objects}', READY_MADE_OBJECTS.length.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-US'))
    .replace('{principles}', String(CURATOR_PRINCIPLES.length))
    .replace('{themes}', String(CONCEPTUAL_THEMES.length));

  const handleToggleLang = () => {
    absurdStore.setLang(lang === 'ru' ? 'en' : 'ru');
  };

  const handleToggleTheme = () => {
    absurdStore.setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  };

  const handleTriggerImport = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = absurdStore.importRecipe(text);
      if (result.ok) {
        onNotify(t.toasts.imported);
      } else {
        onNotify(result.error ? `${t.toasts.importError}: ${result.error}` : t.toasts.recipeInvalid);
      }
    } catch {
      onNotify(t.toasts.importError);
    }
  };

  const handleExportJson = () => {
    const state = absurdStore.getState();
    const recipe = buildRecipeJson(state);
    const json = JSON.stringify(recipe, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `absurd-ai-${state.seed}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify(t.toasts.exported);
  };

  const getLayoutLabel = (mode: LayoutMode): string => {
    if (mode === '3col') return t.topbar.layout3;
    if (mode === '2col') return t.topbar.layout2;
    return t.topbar.layout1;
  };

  return (
    <header className="topbar">
      <div className="topbar-main">
        <div className="topbar-brand">
          <h1 className="brand-mark">
            ABSURD<span className="brand-dot">.</span>AI
          </h1>
          <div className="brand-meta">
            <span>{t.topbar.brandSub}</span>
            <span aria-hidden="true"> / </span>
            <span>{statsLine}</span>
          </div>
        </div>

        <div className="topbar-controls">
          <button
            type="button"
            id="btn-lang-toggle"
            className="btn btn-sm"
            onClick={handleToggleLang}
            aria-label={t.topbar.langBtn}
            title={t.topbar.langBtn}
          >
            {lang === 'ru' ? 'RU / EN' : 'EN / RU'}
          </button>

          <button
            type="button"
            id="btn-theme-toggle"
            className="btn btn-sm"
            onClick={handleToggleTheme}
            aria-label={themeMode === 'dark' ? t.topbar.themeLight : t.topbar.themeDark}
            title={themeMode === 'dark' ? t.topbar.themeLight : t.topbar.themeDark}
          >
            {themeMode === 'dark' ? <IconSun size={13} /> : <IconMoon size={13} />}
            <span>{themeMode === 'dark' ? t.topbar.themeDark : t.topbar.themeLight}</span>
          </button>

          <input
            ref={fileInputRef}
            id="import-recipe-input"
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImportFile}
            aria-label={t.topbar.importJson}
          />
          <button
            type="button"
            id="btn-import-json"
            className="btn btn-sm"
            onClick={handleTriggerImport}
            aria-label={t.topbar.importJson}
          >
            <IconUpload size={13} />
            <span>{t.topbar.importJson}</span>
          </button>

          <button
            type="button"
            id="btn-export-json"
            className="btn btn-sm"
            onClick={handleExportJson}
            aria-label={t.topbar.exportJson}
          >
            <IconDownload size={13} />
            <span>{t.topbar.exportJson}</span>
          </button>

          <button
            type="button"
            id="btn-shortcuts"
            className="btn btn-sm btn-icon"
            onClick={onOpenShortcuts}
            aria-label={t.modals.shortcutsTitle}
            title={t.modals.shortcutsTitle}
          >
            <IconKeyboard size={14} />
          </button>
        </div>
      </div>

      <nav className="rack-bar" aria-label="Module rack controls">
        <div className="rack-pills">
          {MODULE_IDS.map((id) => {
            const visible = !rack.hidden[id];
            const code = id.toUpperCase();
            const title = t.modules[id];
            return (
              <button
                key={id}
                type="button"
                className={`rack-pill${visible ? ' active' : ''}`}
                onClick={() => absurdStore.toggleModuleHidden(id)}
                aria-pressed={visible}
                aria-label={`${code} ${title}`}
                title={`${code} // ${title}`}
              >
                <span className={`te-led${visible ? ' active' : ''}`} aria-hidden="true" />
                <span>{code}</span>
              </button>
            );
          })}

          {anyHiddenOrCollapsed && (
            <button
              type="button"
              id="btn-reset-rack"
              className="btn btn-xs btn-ghost"
              onClick={() => absurdStore.resetRack()}
              aria-label={t.topbar.resetRack}
            >
              {t.topbar.resetRack}
            </button>
          )}
        </div>

        <div className="layout-switch">
          <div className="seg-group" role="group" aria-label="Workspace layout">
            {LAYOUT_OPTIONS.map((opt) => {
              const active = rack.layout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`seg-btn${active ? ' active' : ''}`}
                  onClick={() => absurdStore.setLayout(opt.id)}
                  aria-pressed={active}
                  aria-label={getLayoutLabel(opt.id)}
                  title={getLayoutLabel(opt.id)}
                >
                  {opt.code}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
