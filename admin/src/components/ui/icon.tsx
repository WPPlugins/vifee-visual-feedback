// Stroke-based icon set drawn on a 24×24 grid — original, simplified geometry.
export type IconName = 'plus' | 'copy' | 'check' | 'close' | 'trash' | 'download' | 'settings' | 'link' | 'board' | 'export' | 'chevron-left' | 'chevron-right' | 'sparkles' | 'warning' | 'info' | 'calendar' | 'message-circle';

const PATHS: Record<IconName, string> = {
  plus: 'M12 5v14M5 12h14',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  check: 'M5 13l4 4L19 7',
  close: 'M6 6l12 12M18 6L6 18',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1.5-1.5',
  board: 'M4 4h4v13H4zM10 4h4v9h-4zM16 4h4v16h-4z',
  export: 'M12 15V4M8 8l4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  'chevron-left': 'M14 6l-6 6 6 6',
  'chevron-right': 'M10 6l6 6-6 6',
  sparkles: 'M12 4l1.7 4.3L18 10l-4.3 1.7L12 16l-1.7-4.3L6 10l4.3-1.7L12 4zM18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8 2-2-.8 2-.8.8-2z',
  warning: 'M12 4L2.5 20h19L12 4zM12 10v4M12 17.5v.01',
  info: 'M12 7h.01M12 11v6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  calendar: 'M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18',
  'message-circle': 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  /** When provided, the icon gets an accessible name instead of aria-hidden. */
  ariaLabel?: string;
}

export function Icon({ name, size = 16, className, ariaLabel }: IconProps): JSX.Element {
  // Unknown names degrade to an empty decorative svg; reported loudly in dev.
  const d: string | undefined = PATHS[name];
  if (!d && import.meta.env.DEV) console.error(`[vifee] Unknown admin icon name: "${String(name)}"`);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={ariaLabel === undefined ? true : undefined}
      aria-label={ariaLabel}
      role={ariaLabel === undefined ? undefined : 'img'}
      className={className}
    >
      {d ? <path d={d} /> : null}
    </svg>
  );
}
