import { useMemo } from 'react';
import { UI_STRINGS } from '../data/i18n';
import { LAYER_SUGGESTIONS } from '../data/suggestions';
import { THEME_LEXICON } from '../data/themes';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import type { LayerRole, LockKey } from '../types/absurd';
import { IconLock, IconRefresh, IconUnlock } from './Icons';
import { ModuleShell } from './ModuleShell';

export interface LayersModuleProps {
  onCopy?: (text: string, label?: string) => void;
}

function dedupe(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const item = raw.trim();
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function LayersModule({ onCopy }: LayersModuleProps) {
  const lang = useAbsurdStore((s) => s.lang);
  const autoCopy = useAbsurdStore((s) => s.autoCopy);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m05);
  const theme = useAbsurdStore((s) => s.theme);
  const layers = useAbsurdStore((s) => s.layers);
  const locks = useAbsurdStore((s) => s.locks);

  const t = UI_STRINGS[lang];
  const allLocked =
    locks.layerBase && locks.layerMod && locks.layerDetail && locks.layerMat;

  const chipSets = useMemo(() => {
    const lexicon = THEME_LEXICON[theme];
    return {
      base: [] as string[],
      mod: dedupe([...(lexicon?.twists ?? []), ...LAYER_SUGGESTIONS.MODIFIER]),
      detail: dedupe([...(lexicon?.details ?? []), ...LAYER_SUGGESTIONS.DETAIL]),
      materials: dedupe(lexicon?.materials ?? []),
    };
  }, [theme]);

  const rows: Array<{
    role: LayerRole;
    lockKey: LockKey;
    label: string;
    value: string;
    locked: boolean;
    chips: string[];
  }> = [
    {
      role: 'base',
      lockKey: 'layerBase',
      label: t.layers.baseRole,
      value: layers.base,
      locked: locks.layerBase,
      chips: chipSets.base,
    },
    {
      role: 'mod',
      lockKey: 'layerMod',
      label: t.layers.modRole,
      value: layers.mod,
      locked: locks.layerMod,
      chips: chipSets.mod,
    },
    {
      role: 'detail',
      lockKey: 'layerDetail',
      label: t.layers.detailRole,
      value: layers.detail,
      locked: locks.layerDetail,
      chips: chipSets.detail,
    },
    {
      role: 'materials',
      lockKey: 'layerMat',
      label: t.layers.matRole,
      value: layers.materials,
      locked: locks.layerMat,
      chips: chipSets.materials,
    },
  ];

  const handleResynth = () => {
    const res = absurdStore.regenUnlocked({ copy: autoCopy });
    if (autoCopy) {
      onCopy?.(res.fullPrompt, `${t.dock.regen} · ${t.promptStage.copied}`);
    }
  };

  return (
    <ModuleShell
      id="m05"
      code="M05"
      title={t.modules.m05}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m05')}
      active={!allLocked}
      locked={allLocked}
      headerActions={
        <button
          id="btn-layers-resynth"
          type="button"
          className="btn btn-xs"
          onClick={handleResynth}
          title={t.layers.resynth}
          aria-label={t.layers.resynth}
        >
          <IconRefresh size={12} />
          <span>{t.layers.resynth}</span>
        </button>
      }
    >
      <div className="field-group">
        {rows.map((row) => {
          const inputId = `layer-${row.role}-input`;
          const normalizedVal = row.value.trim().toLowerCase();
          return (
            <div
              key={row.role}
              className={`layer-card${row.locked ? ' locked' : ''}`}
            >
              <div className="layer-head">
                <label htmlFor={inputId} className="layer-role">
                  <span className={`te-led${row.locked ? ' active' : ''}`} aria-hidden="true" />
                  <span>{row.label}</span>
                </label>
                <button
                  id={`btn-lock-${row.lockKey}`}
                  type="button"
                  className={`btn btn-xs btn-lock${row.locked ? ' locked' : ''}`}
                  onClick={() => absurdStore.toggleLock(row.lockKey)}
                  aria-pressed={row.locked}
                  aria-label={`${row.label} — ${
                    lang === 'ru'
                      ? row.locked
                        ? 'Разблокировать'
                        : 'Заблокировать'
                      : row.locked
                        ? 'Unlock'
                        : 'Lock'
                  }`}
                >
                  {row.locked ? <IconLock size={11} /> : <IconUnlock size={11} />}
                  <span>
                    {row.locked ? t.lock.locked : lang === 'ru' ? t.lock.unlock : 'LOCK'}
                  </span>
                </button>
              </div>

              <input
                id={inputId}
                type="text"
                className="te-input"
                value={row.value}
                onChange={(e) => absurdStore.setLayer(row.role, e.target.value)}
                spellCheck={false}
              />

              {row.chips.length > 0 && (
                <div className="chip-row" aria-label={`${row.label} ${t.layers.chipsLabel}`}>
                  {row.chips.map((chip) => {
                    const isActive = normalizedVal === chip.toLowerCase();
                    return (
                      <button
                        key={chip}
                        type="button"
                        className={`chip${isActive ? ' active' : ''}`}
                        onClick={() => absurdStore.setLayer(row.role, chip)}
                        aria-pressed={isActive}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ModuleShell>
  );
}
