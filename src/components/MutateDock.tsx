import { UI_STRINGS } from '../data/i18n';
import { ALL_LOCK_KEYS, absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { IconBatch, IconCopy, IconRefresh } from './Icons';

export interface MutateDockProps {
  onCopy: (text: string, label?: string) => void;
}

export function MutateDock({ onCopy }: MutateDockProps) {
  const lang = useAbsurdStore((s) => s.lang);
  const autoCopy = useAbsurdStore((s) => s.autoCopy);
  const locks = useAbsurdStore((s) => s.locks);
  const lastCompiledFull = useAbsurdStore((s) => s.lastCompiledFull);
  const promptOverride = useAbsurdStore((s) => s.promptOverride);

  const t = UI_STRINGS[lang];
  const lockedCount = ALL_LOCK_KEYS.reduce((acc, key) => acc + (locks[key] ? 1 : 0), 0);

  const handleMutate = () => {
    const res = absurdStore.mutate({ copy: autoCopy });
    if (autoCopy) {
      onCopy(res.fullPrompt, `${t.dock.mutate} · ${t.promptStage.copied}`);
    }
  };

  const handleRegen = () => {
    const res = absurdStore.regenUnlocked({ copy: autoCopy });
    if (autoCopy) {
      onCopy(res.fullPrompt, `${t.dock.regen} · ${t.promptStage.copied}`);
    }
  };

  const handleCopy = () => {
    onCopy(promptOverride ?? lastCompiledFull);
  };

  return (
    <div className="mutate-dock" role="region" aria-label={t.dock.mutate}>
      <div className="mutate-dock-inner">
        <button
          id="btn-mutate"
          type="button"
          className="btn-mutate"
          onClick={handleMutate}
        >
          <span className="btn-mutate-label">
            <span>{t.dock.mutate}</span>
            <span className="btn-mutate-sub">{t.dock.mutateSub}</span>
          </span>
          <span className="keycap">SPACE</span>
        </button>

        <div className="dock-actions">
          <button
            id="btn-dock-copy"
            type="button"
            className="btn btn-sm"
            onClick={handleCopy}
          >
            <IconCopy size={13} />
            <span>{t.dock.copy}</span>
            <span className="keycap">C</span>
          </button>

          <button
            id="btn-dock-regen"
            type="button"
            className="btn btn-sm"
            onClick={handleRegen}
          >
            <IconRefresh size={13} />
            <span>{t.dock.regen}</span>
            <span className="keycap">R</span>
          </button>

          <button
            id="btn-dock-batch"
            type="button"
            className="btn btn-sm"
            onClick={() => absurdStore.runBatch(5)}
          >
            <IconBatch size={13} />
            <span>{t.dock.batch5}</span>
            <span className="keycap">B</span>
          </button>

          <button
            id="btn-dock-autocopy"
            type="button"
            className={`btn btn-sm${autoCopy ? ' btn-active' : ''}`}
            onClick={() => absurdStore.setAutoCopy(!autoCopy)}
            aria-pressed={autoCopy}
          >
            <span className={`te-led${autoCopy ? ' active' : ''}`} aria-hidden="true" />
            <span>
              {t.dock.autoCopy}: {autoCopy ? t.seed.on : t.seed.off}
            </span>
          </button>

          <span className="dock-stat" aria-label={t.dock.lockedCount}>
            {lockedCount}/{ALL_LOCK_KEYS.length}
          </span>
        </div>
      </div>
    </div>
  );
}
