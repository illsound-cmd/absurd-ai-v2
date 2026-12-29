import { useEffect, useMemo, useState } from 'react';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { UI_STRINGS } from '../data/i18n';
import { CURATOR_PRINCIPLES } from '../data/principles';
import { CONCEPTUAL_THEMES } from '../data/themes';
import { buildMarkdownCard } from '../engine/compiler';
import { IconCheck, IconCopy, IconRefresh } from './Icons';

export interface PromptStageProps {
  onCopy: (text: string, label?: string) => void;
}

const COPY_BADGE_TTL_MS = 1600;

export function PromptStage({ onCopy }: PromptStageProps) {
  const lang = useAbsurdStore((s) => s.lang);
  const objA = useAbsurdStore((s) => s.objA);
  const objB = useAbsurdStore((s) => s.objB);
  const crossBreed = useAbsurdStore((s) => s.crossBreed);
  const principleId = useAbsurdStore((s) => s.principleId);
  const theme = useAbsurdStore((s) => s.theme);
  const seed = useAbsurdStore((s) => s.seed);
  const antiGravity = useAbsurdStore((s) => s.antiGravity);
  const mjVersion = useAbsurdStore((s) => s.mj.version);
  const title = useAbsurdStore((s) => s.title);
  const plaque = useAbsurdStore((s) => s.plaque);
  const showPlaque = useAbsurdStore((s) => s.rack.showPlaque);
  const lastCompiledBody = useAbsurdStore((s) => s.lastCompiledBody);
  const lastCompiledFull = useAbsurdStore((s) => s.lastCompiledFull);
  const lastCompiledFlags = useAbsurdStore((s) => s.lastCompiledFlags);
  const promptOverride = useAbsurdStore((s) => s.promptOverride);
  const lastCopyAt = useAbsurdStore((s) => s.lastCopyAt);
  const lastCopyLabel = useAbsurdStore((s) => s.lastCopyLabel);

  const [copyBadgeActive, setCopyBadgeActive] = useState(false);

  useEffect(() => {
    if (!lastCopyAt) {
      setCopyBadgeActive(false);
      return;
    }
    const remaining = COPY_BADGE_TTL_MS - (Date.now() - lastCopyAt);
    if (remaining <= 0) {
      setCopyBadgeActive(false);
      return;
    }
    setCopyBadgeActive(true);
    const timer = window.setTimeout(() => {
      setCopyBadgeActive(false);
    }, remaining);
    return () => window.clearTimeout(timer);
  }, [lastCopyAt]);

  const t = UI_STRINGS[lang];
  const activePrompt = promptOverride ?? lastCompiledFull;

  const activePrinciple = useMemo(
    () => CURATOR_PRINCIPLES.find((p) => p.id === principleId) ?? CURATOR_PRINCIPLES[0],
    [principleId]
  );

  const activeTheme = useMemo(
    () => CONCEPTUAL_THEMES.find((item) => item.id === theme) ?? CONCEPTUAL_THEMES[0],
    [theme]
  );

  const objectTag =
    crossBreed && objB.trim() ? `${objA} × ${objB}` : objA;

  const versionTag = mjVersion === 'niji 6' ? 'niji 6' : `MJ v${mjVersion}`;

  const handleCopyFull = () => {
    onCopy(activePrompt, t.promptStage.copied);
  };

  const handleCopyBody = () => {
    onCopy(lastCompiledBody, t.promptStage.copiedText);
  };

  const handleCopyMd = () => {
    const md = buildMarkdownCard(absurdStore.getState());
    onCopy(md, t.promptStage.copiedMd);
  };

  const handleResetOverride = () => {
    absurdStore.setPromptOverride(null);
  };

  return (
    <section id="module-m00" className="prompt-stage" aria-label={`M00 ${t.modules.m00}`}>
      <div className="prompt-head">
        <div className="te-module-id">
          <span className={`te-led${activePrompt ? ' active' : ''}`} aria-hidden="true" />
          <span className="te-module-code">M00</span>
          <span className="te-module-title">// {t.modules.m00}</span>
          {title && <span className="telemetry-tag">{title}</span>}
        </div>

        <div className="te-module-actions">
          <span className="telemetry-tag">
            {activePrompt.length} {t.promptStage.chars}
          </span>
          <span className="telemetry-tag">
            {lastCompiledFlags.length} {t.promptStage.flags}
          </span>
          <span
            className={`copy-status${copyBadgeActive ? ' show' : ''}`}
            role="status"
            aria-live="polite"
          >
            <IconCheck size={12} />
            <span>{lastCopyLabel || t.promptStage.copied}</span>
          </span>
        </div>
      </div>

      <label htmlFor="prompt-output" className="sr-only">
        {t.modules.m00}
      </label>
      <textarea
        id="prompt-output"
        className="prompt-well"
        rows={3}
        spellCheck={false}
        value={activePrompt}
        onChange={(e) => absurdStore.setPromptOverride(e.target.value)}
        aria-label={t.modules.m00}
      />

      <div className="prompt-meta-bar">
        <div className="telemetry-row">
          <span className="telemetry-tag">{objectTag}</span>
          {activePrinciple && (
            <span className="telemetry-tag">
              {lang === 'ru' ? activePrinciple.ru : activePrinciple.en}
            </span>
          )}
          {activeTheme && (
            <span className="telemetry-tag">{activeTheme.code}</span>
          )}
          <span className="telemetry-tag">SEED #{seed}</span>
          {antiGravity && (
            <span className="telemetry-tag accent">{t.promptStage.zeroG}</span>
          )}
          <span className="telemetry-tag">{versionTag}</span>
          {promptOverride !== null && (
            <button
              type="button"
              className="btn btn-xs btn-ghost"
              onClick={handleResetOverride}
              aria-label="Reset manual prompt edits"
              title="Reset manual prompt edits"
            >
              <IconRefresh size={11} />
              <span>SYNC</span>
            </button>
          )}
        </div>

        <div className="te-module-actions">
          <button
            type="button"
            id="btn-copy-full"
            className="btn btn-sm btn-accent"
            onClick={handleCopyFull}
            aria-label={t.promptStage.copyFull}
          >
            <IconCopy size={13} />
            <span>{t.promptStage.copyFull}</span>
          </button>

          <button
            type="button"
            id="btn-copy-body"
            className="btn btn-sm"
            onClick={handleCopyBody}
            aria-label={t.promptStage.copyTextOnly}
          >
            {t.promptStage.copyTextOnly}
          </button>

          <button
            type="button"
            id="btn-copy-md"
            className="btn btn-sm"
            onClick={handleCopyMd}
            aria-label={t.promptStage.copyMd}
          >
            {t.promptStage.copyMd}
          </button>

          <button
            type="button"
            id="btn-toggle-plaque"
            className={`btn btn-sm${showPlaque ? ' btn-active' : ''}`}
            onClick={() => absurdStore.togglePlaque()}
            aria-pressed={showPlaque}
            aria-label={showPlaque ? t.promptStage.plaqueHide : t.promptStage.plaqueShow}
          >
            {showPlaque ? t.promptStage.plaqueHide : t.promptStage.plaqueShow}
          </button>
        </div>
      </div>

      {showPlaque && (
        <aside className="curator-plaque" aria-label={t.promptStage.plaqueTitle}>
          <div className="plaque-head">
            <h2 className="plaque-title">{plaque.title}</h2>
            <span className="telemetry-tag accent">{plaque.themeCode}</span>
          </div>

          <p className="plaque-statement">{plaque.statement}</p>

          <div className="plaque-grid">
            <div>
              <div className="plaque-meta-label">{t.promptStage.plaqueMaterials}</div>
              <div className="plaque-meta-val">{plaque.materials}</div>
            </div>
            <div>
              <div className="plaque-meta-label">{t.promptStage.plaquePrinciple}</div>
              <div className="plaque-meta-val">{plaque.principleName}</div>
            </div>
            <div>
              <div className="plaque-meta-label">{t.promptStage.plaqueYear}</div>
              <div className="plaque-meta-val">{plaque.year}</div>
            </div>
            <div>
              <div className="plaque-meta-label">{t.promptStage.plaqueSeed}</div>
              <div className="plaque-meta-val">SEED #{plaque.seed}</div>
            </div>
          </div>
        </aside>
      )}
    </section>
  );
}
