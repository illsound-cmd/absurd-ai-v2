import { Fragment, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ArchiveModule } from './components/ArchiveModule';
import { CrossBreedModule } from './components/CrossBreedModule';
import { LayersModule } from './components/LayersModule';
import { MidjourneyRack } from './components/MidjourneyRack';
import { MutateDock } from './components/MutateDock';
import { ObjectAModule } from './components/ObjectAModule';
import { PrinciplesModule } from './components/PrinciplesModule';
import { PromptStage } from './components/PromptStage';
import { SeedPhysicsModule } from './components/SeedPhysicsModule';
import { ShortcutsModal } from './components/ShortcutsModal';
import { ThemeModule } from './components/ThemeModule';
import { TopHeader } from './components/TopHeader';
import { UI_STRINGS } from './data/i18n';
import { registerHeadlessApi } from './engine/headlessApi';
import { absurdStore, useAbsurdStore } from './store/useAbsurdStore';
import type { LayoutMode, ModuleId } from './types/absurd';

const LAYOUT_COLUMNS: Record<LayoutMode, ModuleId[][]> = {
  '3col': [
    ['m01', 'm02', 'm04'],
    ['m03', 'm05'],
    ['m06', 'm07', 'm08'],
  ],
  '2col': [
    ['m01', 'm02', 'm03', 'm04'],
    ['m05', 'm06', 'm07', 'm08'],
  ],
  focus: [['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08']],
};

function isEditableTarget(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el instanceof HTMLElement && el.isContentEditable;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted clipboard contexts.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.className = 'sr-only';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function App() {
  const lang = useAbsurdStore((s) => s.lang);
  const themeMode = useAbsurdStore((s) => s.themeMode);
  const rack = useAbsurdStore((s) => s.rack);

  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg('');
      toastTimerRef.current = null;
    }, 1600);
  }, []);

  const copyText = useCallback(
    (text: string, label?: string) => {
      const state = absurdStore.getState();
      const copiedText = UI_STRINGS[state.lang].promptStage.copied;
      const finalLabel = label ?? copiedText;
      void writeClipboard(text).then((ok) => {
        if (ok) {
          absurdStore.markCopied(finalLabel);
          showToast(finalLabel);
        }
      });
    },
    [showToast]
  );

  useEffect(() => {
    registerHeadlessApi();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setShortcutsOpen(false);
        return;
      }

      if (e.altKey || isEditableTarget(document.activeElement)) return;

      const state = absurdStore.getState();
      const copyLabels = UI_STRINGS[state.lang];

      if (e.key === '?' || (e.code === 'Slash' && e.shiftKey)) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      if (e.metaKey || e.ctrlKey) return;

      switch (e.code) {
        case 'Space': {
          e.preventDefault();
          const res = absurdStore.mutate({ copy: state.autoCopy });
          if (state.autoCopy) {
            copyText(res.fullPrompt, `${copyLabels.dock.mutate} · ${copyLabels.promptStage.copied}`);
          }
          break;
        }
        case 'KeyR': {
          e.preventDefault();
          const res = absurdStore.regenUnlocked({ copy: state.autoCopy });
          if (state.autoCopy) {
            copyText(res.fullPrompt, `${copyLabels.dock.regen} · ${copyLabels.promptStage.copied}`);
          }
          break;
        }
        case 'KeyB': {
          e.preventDefault();
          absurdStore.runBatch(5);
          break;
        }
        case 'KeyC': {
          e.preventDefault();
          copyText(state.promptOverride ?? state.lastCompiledFull);
          break;
        }
        case 'KeyL': {
          e.preventDefault();
          absurdStore.setLang(state.lang === 'ru' ? 'en' : 'ru');
          break;
        }
        case 'KeyT': {
          e.preventDefault();
          absurdStore.setThemeMode(state.themeMode === 'dark' ? 'light' : 'dark');
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [copyText]);

  const moduleNodes: Record<ModuleId, ReactNode> = {
    m01: <ObjectAModule />,
    m02: <CrossBreedModule />,
    m03: <PrinciplesModule />,
    m04: <ThemeModule />,
    m05: <LayersModule onCopy={copyText} />,
    m06: <SeedPhysicsModule />,
    m07: <MidjourneyRack />,
    m08: <ArchiveModule onCopy={copyText} onNotify={showToast} />,
  };

  const visibleColumns = LAYOUT_COLUMNS[rack.layout]
    .map((col) => col.filter((id) => !rack.hidden[id]))
    .filter((col) => col.length > 0);

  return (
    <div className="app-shell">
      <TopHeader
        onCopy={copyText}
        onNotify={showToast}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <PromptStage onCopy={copyText} />

      <main className={`workspace layout-${rack.layout}`}>
        {visibleColumns.map((col, colIdx) => (
          <div key={`${rack.layout}-col-${colIdx}`} className="rack-col">
            {col.map((id) => (
              <Fragment key={id}>{moduleNodes[id]}</Fragment>
            ))}
          </div>
        ))}
      </main>

      <MutateDock onCopy={copyText} />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        onCopy={copyText}
      />

      <div className={`toast${toastMsg ? ' show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </div>
  );
}

export default App;
