import { useMemo } from 'react';
import { UI_STRINGS } from '../data/i18n';
import { CURATOR_PRINCIPLES } from '../data/principles';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { IconBatch, IconCopy, IconDownload, IconPin, IconRefresh } from './Icons';
import { ModuleShell } from './ModuleShell';

export interface ArchiveModuleProps {
  onCopy: (text: string, label?: string) => void;
  onNotify: (msg: string) => void;
}

function truncatePrompt(text: string, limit = 140): string {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).trimEnd()}…`;
}

export function ArchiveModule({ onCopy, onNotify }: ArchiveModuleProps) {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m08);
  const seed = useAbsurdStore((s) => s.seed);
  const history = useAbsurdStore((s) => s.history);
  const batch = useAbsurdStore((s) => s.batch);
  const activeLogTab = useAbsurdStore((s) => s.activeLogTab);

  const t = UI_STRINGS[lang];

  const principleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of CURATOR_PRINCIPLES) {
      map.set(p.id, lang === 'ru' ? p.ru : p.en);
    }
    return map;
  }, [lang]);

  const hasUnpinnedHistory = history.some((item) => !item.pinned);

  const handleClearHistory = () => {
    absurdStore.clearHistory();
    onNotify(t.toasts.historyCleared);
  };

  const handleCopyAllBatch = () => {
    if (batch.length === 0) return;
    const joined = batch.map((entry) => entry.promptFull).join('\n\n');
    onCopy(joined, t.toasts.batchCopied);
  };

  const handleExportTxt = () => {
    if (batch.length === 0) return;
    const lines = batch.map(
      (entry) =>
        `#${entry.index} [SEED ${entry.seed}] ${entry.objB ? `${entry.objA} × ${entry.objB}` : entry.objA}\n${entry.promptFull}`
    );
    const blob = new Blob([lines.join('\n\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `absurd-ai-batch-${seed}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify(t.toasts.exported);
  };

  return (
    <ModuleShell
      id="m08"
      code="M08"
      title={t.modules.m08}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m08')}
      active={activeLogTab === 'batch' ? batch.length > 0 : history.length > 0}
      headerActions={
        <div className="seg-group" role="tablist" aria-label={t.modules.m08}>
          <button
            id="tab-archive-history"
            type="button"
            role="tab"
            aria-selected={activeLogTab === 'history'}
            className={`seg-btn${activeLogTab === 'history' ? ' active' : ''}`}
            onClick={() => absurdStore.setActiveLogTab('history')}
          >
            {t.archive.tabHistory} ({history.length})
          </button>
          <button
            id="tab-archive-batch"
            type="button"
            role="tab"
            aria-selected={activeLogTab === 'batch'}
            className={`seg-btn${activeLogTab === 'batch' ? ' active' : ''}`}
            onClick={() => absurdStore.setActiveLogTab('batch')}
          >
            {t.archive.tabBatch} ({batch.length})
          </button>
        </div>
      }
    >
      {activeLogTab === 'history' ? (
        <div className="field-group" role="tabpanel" aria-labelledby="tab-archive-history">
          <div className="field-row">
            <button
              id="btn-history-clear"
              type="button"
              className="btn btn-xs"
              onClick={handleClearHistory}
              disabled={!hasUnpinnedHistory}
            >
              {t.archive.clearHistory}
            </button>
          </div>

          {history.length === 0 ? (
            <div className="log-empty">{t.archive.emptyHistory}</div>
          ) : (
            <div className="log-list">
              {history.map((item) => {
                const pair = item.crossBreed && item.objB
                  ? `${item.objA} × ${item.objB}`
                  : item.objA;
                const principleLabel = principleById.get(item.principleId) ?? item.principleId;
                return (
                  <article key={item.id} className="log-item">
                    <div className="log-item-head">
                      <span className="log-item-title">{pair}</span>
                      <span className="log-item-meta">#{item.seed}</span>
                    </div>
                    <div className="log-item-meta">{principleLabel}</div>
                    <div className="log-item-body">{truncatePrompt(item.promptFull)}</div>
                    <div className="log-item-actions">
                      <button
                        type="button"
                        className={`btn btn-xs btn-icon${item.pinned ? ' btn-accent' : ''}`}
                        onClick={() => absurdStore.togglePinHistory(item.id)}
                        aria-pressed={item.pinned}
                        title={item.pinned ? t.archive.unpin : t.archive.pin}
                        aria-label={item.pinned ? t.archive.unpin : t.archive.pin}
                      >
                        <IconPin size={12} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs"
                        onClick={() => absurdStore.restoreHistory(item.id)}
                        title={t.archive.restore}
                      >
                        <IconRefresh size={11} />
                        <span>{t.archive.restore}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs"
                        onClick={() => onCopy(item.promptFull)}
                        title={t.archive.quickCopy}
                      >
                        <IconCopy size={11} />
                        <span>{t.archive.quickCopy}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="field-group" role="tabpanel" aria-labelledby="tab-archive-batch">
          <div className="field-row">
            <button
              id="btn-batch-gen"
              type="button"
              className="btn btn-xs btn-accent"
              onClick={() => absurdStore.runBatch(5)}
            >
              <IconBatch size={12} />
              <span>{t.archive.genBatch}</span>
            </button>
            <button
              id="btn-batch-copy-all"
              type="button"
              className="btn btn-xs"
              onClick={handleCopyAllBatch}
              disabled={batch.length === 0}
            >
              <IconCopy size={11} />
              <span>{t.archive.copyAll}</span>
            </button>
            <button
              id="btn-batch-export"
              type="button"
              className="btn btn-xs"
              onClick={handleExportTxt}
              disabled={batch.length === 0}
            >
              <IconDownload size={11} />
              <span>{t.archive.exportTxt}</span>
            </button>
          </div>

          {batch.length === 0 ? (
            <div className="log-empty">{t.archive.emptyBatch}</div>
          ) : (
            <div className="log-list">
              {batch.map((entry) => {
                const pair = entry.objB ? `${entry.objA} × ${entry.objB}` : entry.objA;
                const principleLabel = principleById.get(entry.principleId) ?? entry.principleId;
                return (
                  <article key={entry.id} className="log-item">
                    <div className="log-item-head">
                      <span className="log-item-title">
                        {String(entry.index).padStart(2, '0')} · {pair}
                      </span>
                      <span className="log-item-meta">#{entry.seed}</span>
                    </div>
                    <div className="log-item-meta">{principleLabel}</div>
                    <div className="log-item-body">{entry.promptFull}</div>
                    <div className="log-item-actions">
                      <button
                        type="button"
                        className="btn btn-xs"
                        onClick={() => onCopy(entry.promptFull)}
                        title={t.archive.quickCopy}
                      >
                        <IconCopy size={11} />
                        <span>{t.archive.quickCopy}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </ModuleShell>
  );
}
