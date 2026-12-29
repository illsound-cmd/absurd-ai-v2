import { UI_STRINGS } from '../data/i18n';
import { useAbsurdStore } from '../store/useAbsurdStore';
import { IconClose, IconCopy } from './Icons';

export interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  onCopy: (text: string, label?: string) => void;
}

const HEADLESS_API_SNIPPET = `// window.ABSURD_AI
window.ABSURD_AI.getStats();
window.ABSURD_AI.mutate({ copy: false });
window.ABSURD_AI.regenUnlocked({ copy: false });
window.ABSURD_AI.batch(5);
window.ABSURD_AI.searchObjects('samovar', 'all', 20);
window.ABSURD_AI.setObjectA('Vintage rotary telephone');
window.ABSURD_AI.setCrossBreed(true, 'hybrid');
window.ABSURD_AI.setPrinciple('dysfunctional_utility');
window.ABSURD_AI.setTheme('Bureaucracy');
window.ABSURD_AI.setMJ({ version: '9', ar: '3:4', chaos: '15' });
window.ABSURD_AI.setLock('objA', true);
window.ABSURD_AI.exportRecipe();`;

export function ShortcutsModal({ open, onClose, onCopy }: ShortcutsModalProps) {
  const lang = useAbsurdStore((s) => s.lang);
  const t = UI_STRINGS[lang];

  if (!open) return null;

  const shortcuts: Array<{ key: string; desc: string }> = [
    { key: 'Space', desc: t.modals.shortcutMutate },
    { key: 'R', desc: t.modals.shortcutRegen },
    { key: 'B', desc: t.modals.shortcutBatch },
    { key: 'C', desc: t.modals.shortcutCopy },
    { key: 'L', desc: t.modals.shortcutLang },
    { key: 'T', desc: t.modals.shortcutTheme },
    { key: '?', desc: t.modals.shortcutHelp },
    { key: 'Esc', desc: t.modals.shortcutClose },
  ];

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-modal-title"
      >
        <div className="modal-head">
          <h2 id="shortcuts-modal-title" className="te-module-title">
            {t.modals.shortcutsTitle}
          </h2>
          <button
            id="btn-modal-close"
            type="button"
            className="btn btn-xs btn-icon"
            onClick={onClose}
            aria-label={t.modals.close}
            title={t.modals.close}
          >
            <IconClose size={14} />
          </button>
        </div>

        <div className="modal-body">
          <div className="field-group">
            {shortcuts.map((row) => (
              <div key={row.key} className="shortcut-row">
                <span>{row.desc}</span>
                <span className="keycap">{row.key}</span>
              </div>
            ))}
          </div>

          <div className="field-group">
            <div className="field-label">
              <span>{t.modals.apiTitle}</span>
              <button
                id="btn-copy-api-snippet"
                type="button"
                className="btn btn-xs"
                onClick={() => onCopy(HEADLESS_API_SNIPPET, t.modals.copySnippet)}
              >
                <IconCopy size={11} />
                <span>{t.modals.copySnippet}</span>
              </button>
            </div>
            <pre className="code-block">
              <code>{HEADLESS_API_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
