import { UI_STRINGS } from '../data/i18n';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { IconDice, IconLock, IconUnlock } from './Icons';
import { ModuleShell } from './ModuleShell';

export function SeedPhysicsModule() {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m06);
  const seed = useAbsurdStore((s) => s.seed);
  const antiGravity = useAbsurdStore((s) => s.antiGravity);
  const locks = useAbsurdStore((s) => s.locks);

  const t = UI_STRINGS[lang];
  const fullyLocked = locks.seed && locks.antiGravity;

  const handleSeedChange = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      absurdStore.setSeed(parsed);
    }
  };

  return (
    <ModuleShell
      id="m06"
      code="M06"
      title={t.modules.m06}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m06')}
      active={antiGravity || !fullyLocked}
      locked={fullyLocked}
    >
      <div className="field-group">
        <label htmlFor="seed-input" className="field-label">
          <span>{t.seed.seedLabel}</span>
          <span>MULBERRY32</span>
        </label>
        <div className="field-row">
          <input
            id="seed-input"
            type="number"
            className="te-input"
            min={0}
            max={4294967295}
            value={seed}
            onChange={(e) => handleSeedChange(e.target.value)}
            aria-label={t.seed.seedLabel}
          />
          <button
            id="btn-seed-reroll"
            type="button"
            className="btn btn-sm btn-icon"
            onClick={() => absurdStore.rerollSeed()}
            title={t.seed.reroll}
            aria-label={t.seed.reroll}
          >
            <IconDice size={14} />
          </button>
          <button
            id="btn-lock-seed"
            type="button"
            className={`btn btn-sm btn-lock${locks.seed ? ' locked' : ''}`}
            onClick={() => absurdStore.toggleLock('seed')}
            aria-pressed={locks.seed}
            aria-label={`${t.seed.seedLabel} — ${
              lang === 'ru'
                ? locks.seed
                  ? 'Разблокировать'
                  : 'Заблокировать'
                : locks.seed
                  ? 'Unlock'
                  : 'Lock'
            }`}
          >
            {locks.seed ? <IconLock size={12} /> : <IconUnlock size={12} />}
            <span>
              {locks.seed ? t.lock.locked : lang === 'ru' ? t.lock.unlock : 'LOCK'}
            </span>
          </button>
        </div>
      </div>

      <div className="field-group">
        <div className="toggle-row">
          <span className="toggle-label">
            <span className={`te-led${antiGravity ? ' active' : ''}`} aria-hidden="true" />
            <span>{t.seed.antiGravity}</span>
          </span>
          <div className="field-row">
            <button
              id="btn-anti-gravity"
              type="button"
              className={`btn btn-xs${antiGravity ? ' btn-accent' : ''}`}
              onClick={() => absurdStore.setAntiGravity(!antiGravity)}
              aria-pressed={antiGravity}
            >
              {antiGravity ? t.seed.on : t.seed.off}
            </button>
            <button
              id="btn-lock-antiGravity"
              type="button"
              className={`btn btn-xs btn-lock${locks.antiGravity ? ' locked' : ''}`}
              onClick={() => absurdStore.toggleLock('antiGravity')}
              aria-pressed={locks.antiGravity}
              aria-label={`${t.seed.antiGravity} — ${
                lang === 'ru'
                  ? locks.antiGravity
                    ? 'Разблокировать'
                    : 'Заблокировать'
                  : locks.antiGravity
                    ? 'Unlock'
                    : 'Lock'
              }`}
            >
              {locks.antiGravity ? <IconLock size={11} /> : <IconUnlock size={11} />}
            </button>
          </div>
        </div>
      </div>

      <div className="field-group">
        <div className="field-label">
          <span>{t.seed.lockMatrix}</span>
        </div>
        <div className="grid-3">
          <button
            id="btn-lock-all"
            type="button"
            className="btn btn-xs"
            onClick={() => absurdStore.setAllLocks(true)}
          >
            {t.seed.lockAll}
          </button>
          <button
            id="btn-unlock-all"
            type="button"
            className="btn btn-xs"
            onClick={() => absurdStore.setAllLocks(false)}
          >
            {t.seed.unlockAll}
          </button>
          <button
            id="btn-lock-params-only"
            type="button"
            className="btn btn-xs"
            onClick={() => absurdStore.keepParamsOnlyLocks()}
          >
            {t.seed.paramsOnly}
          </button>
        </div>
      </div>
    </ModuleShell>
  );
}
