import type { ReactNode } from 'react';

export type BadgeKind = 'status' | 'priority' | 'issueType';

/**
 * Priority / issueType values that have matching `.vifee-badge--*` styles in
 * styles/index.scss. Anything else renders with the base class alone. Status is
 * not listed: it always gets `.vifee-badge--status` and takes its colour from
 * the inline `--vifee-chip-*` style, not a per-value class.
 */
const KNOWN_VALUES: Record<'priority' | 'issueType', ReadonlySet<string>> = {
  priority: new Set(['urgent', 'high', 'normal', 'low']),
  issueType: new Set(['bug', 'task', 'question', 'idea']),
};

interface BadgeProps {
  kind: BadgeKind;
  value: string;
  children?: ReactNode;
  style?: Record<string, string>;
}

function modifierClass(kind: BadgeKind, value: string, styled: boolean): string | null {
  if (kind === 'status') return 'vifee-badge--status';
  if (kind === 'issueType' && styled) return null;
  if (!KNOWN_VALUES[kind].has(value)) return null;
  if (kind === 'priority') return `vifee-badge--priority-${value}`;
  return `vifee-badge--issue-${value}`;
}

export function Badge({ kind, value, children, style }: BadgeProps): JSX.Element {
  const modifier = modifierClass(kind, value, undefined !== style);
  return (
    <span className={modifier ? `vifee-badge ${modifier}` : 'vifee-badge'} style={style}>
      {children ?? value.replace(/-/g, ' ')}
    </span>
  );
}
