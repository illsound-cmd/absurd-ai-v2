import { useMemo, useState } from 'react';
import { UI_STRINGS } from '../data/i18n';
import { ASPECT_RATIOS, DEFAULT_MJ_PROFILES, MJ_VERSIONS } from '../data/suggestions';
import { absurdStore, useAbsurdStore } from '../store/useAbsurdStore';
import { IconClose } from './Icons';
import { ModuleShell } from './ModuleShell';

export function MidjourneyRack() {
  const lang = useAbsurdStore((s) => s.lang);
  const collapsed = useAbsurdStore((s) => s.rack.collapsed.m07);
  const mj = useAbsurdStore((s) => s.mj);
  const paramsLocked = useAbsurdStore((s) => s.locks.params);

  const [profileInput, setProfileInput] = useState('');

  const t = UI_STRINGS[lang];

  const allProfiles = useMemo(() => {
    const defaults = new Set<string>(DEFAULT_MJ_PROFILES);
    const custom = mj.profiles.filter((p) => !defaults.has(p));
    return {
      defaults,
      list: [...DEFAULT_MJ_PROFILES, ...custom],
    };
  }, [mj.profiles]);

  const handleAddProfile = () => {
    const trimmed = profileInput.trim();
    if (!trimmed) return;
    absurdStore.addProfile(trimmed);
    setProfileInput('');
  };

  const toggles: Array<{
    id: string;
    label: string;
    active: boolean;
    onToggle: () => void;
  }> = [
    {
      id: 'mj-toggle-raw',
      label: t.mj.styleRaw,
      active: mj.styleRaw,
      onToggle: () => absurdStore.setMj({ styleRaw: !mj.styleRaw }),
    },
    {
      id: 'mj-toggle-seed-flag',
      label: t.mj.seedFlag,
      active: mj.seedFlag,
      onToggle: () => absurdStore.setMj({ seedFlag: !mj.seedFlag }),
    },
    {
      id: 'mj-toggle-material',
      label: t.mj.materialRealism,
      active: mj.materialRealism,
      onToggle: () => absurdStore.setMj({ materialRealism: !mj.materialRealism }),
    },
    {
      id: 'mj-toggle-white',
      label: t.mj.pureWhite,
      active: mj.pureWhite,
      onToggle: () => absurdStore.setMj({ pureWhite: !mj.pureWhite }),
    },
  ];

  return (
    <ModuleShell
      id="m07"
      code="M07"
      title={t.modules.m07}
      collapsed={collapsed}
      onToggleCollapse={() => absurdStore.toggleModuleCollapsed('m07')}
      active={true}
      locked={paramsLocked}
      onToggleLock={() => absurdStore.toggleLock('params')}
      lockLabel={lang === 'ru' ? 'Заблокировать' : 'Lock'}
      unlockLabel={lang === 'ru' ? 'Разблокировать' : 'Unlock'}
    >
      <div className="field-group">
        <div className="field-label">
          <span>{t.mj.version}</span>
          <span>--v</span>
        </div>
        <div className="seg-group" role="group" aria-label={t.mj.version}>
          {MJ_VERSIONS.map((ver) => (
            <button
              key={ver}
              type="button"
              className={`seg-btn${mj.version === ver ? ' active' : ''}`}
              onClick={() => absurdStore.setMj({ version: ver })}
              aria-pressed={mj.version === ver}
            >
              {ver}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <div className="field-label">
          <span>{t.mj.ar}</span>
          <span>--ar {mj.ar}</span>
        </div>
        <div className="grid-4" role="group" aria-label={t.mj.ar}>
          {ASPECT_RATIOS.map((ratio) => (
            <button
              key={ratio}
              type="button"
              className={`btn btn-xs${mj.ar === ratio ? ' btn-active' : ''}`}
              onClick={() => absurdStore.setMj({ ar: ratio })}
              aria-pressed={mj.ar === ratio}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-3">
        <div className="field-group">
          <label htmlFor="mj-stylize-input" className="field-label">
            <span>{t.mj.stylize}</span>
            <span>--s</span>
          </label>
          <input
            id="mj-stylize-input"
            type="number"
            className="te-input"
            min={0}
            max={1000}
            value={mj.stylize}
            onChange={(e) => absurdStore.setMj({ stylize: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label htmlFor="mj-chaos-input" className="field-label">
            <span>{t.mj.chaos}</span>
            <span>--c</span>
          </label>
          <input
            id="mj-chaos-input"
            type="number"
            className="te-input"
            min={0}
            max={100}
            value={mj.chaos}
            onChange={(e) => absurdStore.setMj({ chaos: e.target.value })}
          />
        </div>

        <div className="field-group">
          <label htmlFor="mj-weird-input" className="field-label">
            <span>{t.mj.weird}</span>
            <span>--w</span>
          </label>
          <input
            id="mj-weird-input"
            type="number"
            className="te-input"
            min={0}
            max={3000}
            value={mj.weird}
            onChange={(e) => absurdStore.setMj({ weird: e.target.value })}
          />
        </div>
      </div>

      <div className="grid-2">
        {toggles.map((item) => (
          <button
            key={item.id}
            id={item.id}
            type="button"
            className={`btn btn-sm${item.active ? ' btn-active' : ''}`}
            onClick={item.onToggle}
            aria-pressed={item.active}
          >
            <span className={`te-led${item.active ? ' active' : ''}`} aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="field-group">
        <div className="field-label">
          <span>{t.mj.profiles}</span>
          <span>--p</span>
        </div>
        <div className="chip-row" role="group" aria-label={t.mj.profiles}>
          {allProfiles.list.map((profile) => {
            const isActive = mj.profiles.includes(profile);
            const isDefault = allProfiles.defaults.has(profile);
            return (
              <span
                key={profile}
                className={`chip${isActive ? ' active' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => absurdStore.toggleProfile(profile)}
                  aria-pressed={isActive}
                >
                  {profile}
                </button>
                {!isDefault && (
                  <button
                    type="button"
                    className="chip-remove"
                    onClick={() => absurdStore.removeProfile(profile)}
                    aria-label={`Remove ${profile}`}
                  >
                    <IconClose size={10} />
                  </button>
                )}
              </span>
            );
          })}
        </div>
        <div className="profile-add-row">
          <input
            id="mj-profile-input"
            type="text"
            className="te-input"
            value={profileInput}
            placeholder={t.mj.profilePlaceholder}
            onChange={(e) => setProfileInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddProfile();
              }
            }}
            spellCheck={false}
          />
          <button
            id="btn-mj-profile-add"
            type="button"
            className="btn btn-sm"
            onClick={handleAddProfile}
            aria-label={t.mj.addProfile}
            title={t.mj.addProfile}
          >
            +
          </button>
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="mj-no-input" className="field-label">
          <span>{t.mj.noTerms}</span>
          <span>--no</span>
        </label>
        <input
          id="mj-no-input"
          type="text"
          className="te-input"
          value={mj.noTerms}
          onChange={(e) => absurdStore.setMj({ noTerms: e.target.value })}
          spellCheck={false}
        />
      </div>

      <div className="field-group">
        <label htmlFor="mj-custom-input" className="field-label">
          <span>{t.mj.customDirectives}</span>
        </label>
        <input
          id="mj-custom-input"
          type="text"
          className="te-input"
          value={mj.customDirectives}
          placeholder={t.mj.customPlaceholder}
          onChange={(e) => absurdStore.setMj({ customDirectives: e.target.value })}
          spellCheck={false}
        />
      </div>
    </ModuleShell>
  );
}
