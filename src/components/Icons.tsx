import type { ReactNode } from 'react';

export interface IconProps {
  size?: number;
  className?: string;
}

function Svg({
  size = 14,
  className,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconLock({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="5" y="11" width="14" height="10" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <line x1="12" y1="15" x2="12" y2="17" />
    </Svg>
  );
}

export function IconUnlock({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="5" y="11" width="14" height="10" />
      <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
      <line x1="12" y1="15" x2="12" y2="17" />
    </Svg>
  );
}

export function IconDice({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="3" y="3" width="18" height="18" />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function IconCopy({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="9" y="9" width="12" height="12" />
      <path d="M15 9V3H3v12h6" />
    </Svg>
  );
}

export function IconCheck({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <polyline points="4 12.5 9.5 18 20 6" />
    </Svg>
  );
}

export function IconSwap({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <polyline points="16 4 20 8 16 12" />
      <line x1="4" y1="8" x2="20" y2="8" />
      <polyline points="8 20 4 16 8 12" />
      <line x1="20" y1="16" x2="4" y2="16" />
    </Svg>
  );
}

export function IconRefresh({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <path d="M20 12a8 8 0 1 1-2.34-5.66L20 9" />
      <polyline points="20 3 20 9 14 9" />
    </Svg>
  );
}

export function IconLayers({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <polygon points="12 3 21 8 12 13 3 8 12 3" />
      <polyline points="3 12.5 12 17.5 21 12.5" />
      <polyline points="3 17 12 22 21 17" />
    </Svg>
  );
}

export function IconSliders({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <line x1="9" y1="3.5" x2="9" y2="8.5" />
      <line x1="15" y1="9.5" x2="15" y2="14.5" />
      <line x1="7" y1="15.5" x2="7" y2="20.5" />
    </Svg>
  );
}

export function IconPin({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <line x1="8" y1="4" x2="16" y2="4" />
      <path d="M9 4v6l-3 4h12l-3-4V4" />
      <line x1="12" y1="14" x2="12" y2="21" />
    </Svg>
  );
}

export function IconDownload({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <line x1="12" y1="3" x2="12" y2="15" />
      <polyline points="7 10 12 15 17 10" />
      <polyline points="4 17 4 20 20 20 20 17" />
    </Svg>
  );
}

export function IconUpload({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <line x1="12" y1="15" x2="12" y2="3" />
      <polyline points="7 8 12 3 17 8" />
      <polyline points="4 17 4 20 20 20 20 17" />
    </Svg>
  );
}

export function IconKeyboard({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="2" y="5" width="20" height="14" />
      <line x1="6" y1="9" x2="6.01" y2="9" />
      <line x1="10" y1="9" x2="10.01" y2="9" />
      <line x1="14" y1="9" x2="14.01" y2="9" />
      <line x1="18" y1="9" x2="18.01" y2="9" />
      <line x1="6" y1="12.5" x2="6.01" y2="12.5" />
      <line x1="10" y1="12.5" x2="10.01" y2="12.5" />
      <line x1="14" y1="12.5" x2="14.01" y2="12.5" />
      <line x1="18" y1="12.5" x2="18.01" y2="12.5" />
      <line x1="7" y1="16" x2="17" y2="16" />
    </Svg>
  );
}

export function IconSun({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="7.05" y2="7.05" />
      <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" />
      <line x1="19.07" y1="4.93" x2="16.95" y2="7.05" />
      <line x1="7.05" y1="16.95" x2="4.93" y2="19.07" />
    </Svg>
  );
}

export function IconMoon({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.7 6.7 0 0 0 10.5 10.5Z" />
    </Svg>
  );
}

export function IconChevron({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <polyline points="6 9 12 15 18 9" />
    </Svg>
  );
}

export function IconGrid({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </Svg>
  );
}

export function IconBatch({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <rect x="3" y="7" width="14" height="14" />
      <polyline points="7 7 7 3 21 3 21 17 17 17" />
      <line x1="7" y1="12" x2="13" y2="12" />
      <line x1="7" y1="16" x2="11" y2="16" />
    </Svg>
  );
}

export function IconClose({ size, className }: IconProps) {
  return (
    <Svg size={size} className={className}>
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </Svg>
  );
}
