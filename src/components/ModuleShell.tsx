import type { ReactNode } from 'react';
import type { ModuleId } from '../types/absurd';
import { IconChevron, IconLock, IconUnlock } from './Icons';

export interface ModuleShellProps {
  id: ModuleId;
  code: string;
  title: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  active?: boolean;
  locked?: boolean;
  onToggleLock?: () => void;
  lockLabel?: string;
  unlockLabel?: string;
  headerActions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ModuleShell({
  id,
  code,
  title,
  collapsed,
  onToggleCollapse,
  active = false,
  locked = false,
  onToggleLock,
  lockLabel = 'Lock',
  unlockLabel = 'Unlock',
  headerActions,
  children,
  className,
}: ModuleShellProps) {
  const sectionClass = [
    'te-module',
    locked ? 'is-locked' : '',
    collapsed ? 'is-collapsed' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const ledActive = active || locked;
  const bodyId = `module-body-${id}`;

  return (
    <section id={`module-${id}`} className={sectionClass} aria-label={`${code} ${title}`}>
      <header className="te-module-head">
        <button
          type="button"
          className="te-module-id"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          aria-controls={bodyId}
        >
          <IconChevron size={12} className="te-module-chevron" />
          <span className={`te-led${ledActive ? ' active' : ''}`} aria-hidden="true" />
          <span className="te-module-code">{code}</span>
          <span className="te-module-title">{title}</span>
        </button>

        <div className="te-module-actions">
          {headerActions}
          {onToggleLock && (
            <button
              type="button"
              className={`btn btn-xs btn-lock${locked ? ' locked' : ''}`}
              onClick={onToggleLock}
              aria-pressed={locked}
              title={locked ? unlockLabel : lockLabel}
            >
              {locked ? <IconLock size={11} /> : <IconUnlock size={11} />}
              <span>{locked ? 'LOCKED' : 'LOCK'}</span>
            </button>
          )}
        </div>
      </header>

      {!collapsed && (
        <div id={bodyId} className="te-module-body">
          {children}
        </div>
      )}
    </section>
  );
}
