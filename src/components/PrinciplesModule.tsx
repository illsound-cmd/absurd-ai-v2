import { useMemo } from 'react';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { UI_STRINGS } from '../data/i18n';
import { CURATOR_PRINCIPLES } from '../data/principles';
import { ModuleShell } from './ModuleShell';
import { IconDice } from './Icons';

export function PrinciplesModule() {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m03);
  const locked = useAbsurdStore((s) => s.locks.principle);
  const principleId = useAbsurdStore((s) => s.principleId);

  const t = UI_STRINGS[lang];

  const activePrinciple = useMemo(
    () => CURATOR_PRINCIPLES.find((p) => p.id === principleId) ?? CURATOR_PRINCIPLES[0],
    [principleId]
  );

  return (
    <ModuleShell
      id="m03"
      code="M03"
      title={t.modules.m03}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m03')}
      active={Boolean(activePrinciple)}
      locked={locked}
      onToggleLock={() => absurdStore.toggleLock('principle')}
      lockLabel={lang === 'ru' ? 'Закрепить' : 'Lock'}
      unlockLabel={lang === 'ru' ? 'Открепить' : 'Unlock'}
      headerActions={
        <button
          type="button"
          className="btn btn-xs btn-icon"
          onClick={() => absurdStore.randomPrinciple()}
          aria-label="Random principle"
          title="Random principle"
        >
          <IconDice size={13} />
        </button>
      }
    >
      <div className="principles-grid" role="group" aria-label={t.modules.m03}>
        {CURATOR_PRINCIPLES.map((principle, idx) => {
          const active = principle.id === principleId;
          const num = String(idx + 1).padStart(2, '0');
          return (
            <button
              key={principle.id}
              type="button"
              className={`principle-btn${active ? ' active' : ''}`}
              onClick={() => absurdStore.setPrinciple(principle.id)}
              aria-pressed={active}
              title={principle.promptRule}
            >
              <span className="principle-num">{num}</span>
              <span>{lang === 'ru' ? principle.ru : principle.en}</span>
            </button>
          );
        })}
      </div>

      {activePrinciple && (
        <div className="rule-preview">
          <strong>{t.principles.rulePrefix}:</strong> {activePrinciple.promptRule}
        </div>
      )}
    </ModuleShell>
  );
}
