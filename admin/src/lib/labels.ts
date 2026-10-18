import { __ } from '@wordpress/i18n';
import type { FeedbackIssueType, FeedbackPriority } from '../api/admin-gateway';

export interface LabeledOption<T extends string> { value: T; label: string; }
export interface StatusOption { value: string; label: string; color: string; isDefault: boolean; }

function toLabelMap<T extends string>(options: LabeledOption<T>[]): Record<T, string> {
  return Object.fromEntries(options.map((option) => [option.value, option.label])) as Record<T, string>;
}

/** The five fixed statuses — the contract a free-only site (no `schemas` in config) still honours. */
const FALLBACK_STATUSES: StatusOption[] = [
  { value: 'open', label: __('To do', 'vifee-visual-feedback'), color: '#3b82f6', isDefault: true },
  { value: 'in_progress', label: __('In progress', 'vifee-visual-feedback'), color: '#ff9d00', isDefault: false },
  { value: 'verification', label: __('Needs review', 'vifee-visual-feedback'), color: '#8b5cf6', isDefault: false },
  { value: 'resolved', label: __('Done', 'vifee-visual-feedback'), color: '#00a63e', isDefault: false },
  { value: 'archived', label: __('Archived', 'vifee-visual-feedback'), color: '#a3a3a3', isDefault: false },
];

const CONFIG_STATUSES: StatusOption[] = (() => {
  const raw = window.vifeeAdminConfig?.schemas?.statuses;
  if (!Array.isArray(raw) || raw.length === 0) return FALLBACK_STATUSES;
  return raw.map((s) => ({ value: s.key, label: s.label, color: s.color, isDefault: Boolean(s.isDefault) }));
})();

/** Every configured status except `archived` — the kanban columns, in config order. */
export const WORKFLOW_STATUSES: StatusOption[] = CONFIG_STATUSES.filter((s) => s.value !== 'archived');

export const ARCHIVED_STATUS: StatusOption =
  CONFIG_STATUSES.find((s) => s.value === 'archived') ?? FALLBACK_STATUSES[4];

/** Every configured status label, keyed by status value — a single item's badge needs a label for `archived` too. */
export const STATUS_LABELS: Record<string, string> = Object.fromEntries(CONFIG_STATUSES.map((s) => [s.value, s.label]));

function humanize(key: string): string {
  const spaced = key.replace(/_/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function statusLabel(key: string): string {
  return STATUS_LABELS[key] ?? humanize(key);
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

/** Per-channel linear blend: `round(a + (b - a) * t)`. Pure, no DOM. */
function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

/**
 * Derive a chip palette from a single accent colour. Pure, JS-only, `#rrggbb` out.
 * `dot` is the accent itself; `bg`/`border` are very light tints; `text` is a
 * dark shade chosen for WCAG-AA contrast on `bg`.
 */
export function deriveChipColors(accent: string): { bg: string; text: string; border: string; dot: string } {
  return {
    dot: accent,
    bg: mix(accent, '#ffffff', 0.92),
    border: mix(accent, '#ffffff', 0.8),
    text: mix(accent, '#000000', 0.45),
  };
}

const NEUTRAL = { bg: '#f5f5f5', text: '#4d4d4d', border: '#e5e5e5', dot: '#a3a3a3' };

/** Inline CSS custom properties for a status chip — derived for a known key, neutral grey for an unknown one. */
export function statusChipStyle(key: string): Record<string, string> {
  const option = CONFIG_STATUSES.find((s) => s.value === key);
  const c = option ? deriveChipColors(option.color) : NEUTRAL;
  return { '--vifee-chip-bg': c.bg, '--vifee-chip-text': c.text, '--vifee-chip-border': c.border, '--vifee-chip-dot': c.dot };
}

export const PRIORITY_OPTIONS: LabeledOption<FeedbackPriority>[] = [
  { value: 'urgent', label: __('Urgent', 'vifee-visual-feedback') },
  { value: 'high', label: __('High', 'vifee-visual-feedback') },
  { value: 'normal', label: __('Normal', 'vifee-visual-feedback') },
  { value: 'low', label: __('Low', 'vifee-visual-feedback') },
];

export const PRIORITY_LABELS: Record<FeedbackPriority, string> = toLabelMap(PRIORITY_OPTIONS);

export interface IssueTypeOption { value: string; label: string; color: string; }

/** Free's four types — used when the page config carries none. */
const FREE_ISSUE_TYPES: IssueTypeOption[] = [
  { value: 'bug', label: __('Bug', 'vifee-visual-feedback'), color: '#dc2626' },
  { value: 'task', label: __('Task', 'vifee-visual-feedback'), color: '#0284c7' },
  { value: 'question', label: __('Question', 'vifee-visual-feedback'), color: '#7c3aed' },
  { value: 'idea', label: __('Idea', 'vifee-visual-feedback'), color: '#a16207' },
];

export const ISSUE_TYPE_OPTIONS: IssueTypeOption[] = (() => {
  const raw = window.vifeeAdminConfig?.schemas?.issueTypes;
  if (!Array.isArray(raw) || raw.length === 0 || typeof raw[0] !== 'object') return FREE_ISSUE_TYPES;
  return raw.map((t) => ({ value: t.key, label: t.label, color: t.color }));
})();

export const ISSUE_TYPE_LABELS: Record<string, string> = Object.fromEntries(ISSUE_TYPE_OPTIONS.map((t) => [t.value, t.label]));

/** The type's label, or its key when the type is no longer configured. */
export function issueTypeLabel(key: FeedbackIssueType): string {
  return ISSUE_TYPE_LABELS[key] ?? key;
}

/** Inline badge colours for types that differ from free's look; `undefined` keeps the stylesheet's badge. */
export function issueTypeStyle(key: FeedbackIssueType): Record<string, string> | undefined {
  const type = ISSUE_TYPE_OPTIONS.find((t) => t.value === key);
  if (!type || FREE_ISSUE_TYPES.some((free) => free.value === key && free.color === type.color)) return undefined;
  return { color: type.color, background: `color-mix(in srgb, ${type.color} 10%, #ffffff)` };
}

  export function pageLabel(value: string): string {
    try {
      const url = new URL(value);
      return `${url.hostname}${url.pathname}`;
    } catch {
      return value;
    }
  }

  /**
   * Defense-in-depth for hrefs rendered from user-generated data: only
   * http(s) URLs may become clickable links — `javascript:`/`data:` URIs
   * submitted by an anonymous reviewer must never execute in an admin's
   * browser on click.
   */
  export function safeExternalUrl(value: string): string | undefined {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : undefined;
    } catch {
      return undefined;
    }
  }

/**
 * A page of this site, or nothing: guest-supplied page URLs become the team's
 * "Open pin on the page" link, so another host never gets a link.
 */
export function siteUrl(value: string): string | undefined {
  const href = safeExternalUrl(value);
  if (!href) return undefined;
  const config = window.vifeeAdminConfig;
  let hosts = config?.pageHosts ?? [];
  if (hosts.length === 0 && config?.homeUrl) {
    try {
      hosts = [new URL(config.homeUrl).hostname];
    } catch {
      hosts = [];
    }
  }
  return hosts.includes(new URL(href).hostname) ? href : undefined;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

const FALLBACK_USER = { name: __('Unknown user', 'vifee-visual-feedback'), initials: '?' };

function configUser(id: number): { name: string; initials: string } {
  return window.vifeeAdminConfig.users.find((user) => user.id === id) ?? FALLBACK_USER;
}

export function userName(id: number): string {
  return configUser(id).name;
}

export function userInitials(id: number): string {
  return configUser(id).initials;
}

// Takes the site-tz calendar day already computed server-side
// (dueDateLocalDay) — never a UTC instant. new Date(y, m, d) constructs a
// LOCAL-midnight Date (per the JS spec), so formatting it never re-derives
// a different day than the one actually passed in, regardless of the
// browser's own timezone offset. Do not "simplify" this to
// `new Date(dueDateLocalDay)` — that parses as UTC midnight and can shift
// by a day in either direction depending on the browser's offset.
export function formatDue(dueDateLocalDay: string): string {
  const [year, month, day] = dueDateLocalDay.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(year, month - 1, day));
}

// dueDateUtc is already the precise end-of-site-day instant, converted to
// UTC server-side (FeedbackController::update()) — no timezone math belongs
// here at all. The previous implementation rebuilt "23:59:59" in the
// BROWSER's timezone from the instant's Y/M/D, which could disagree with the
// stored deadline by up to a day (review doc §1.4).
export function isOverdue(dueDateUtc: string): boolean {
  const due = new Date(dueDateUtc);
  if (Number.isNaN(due.getTime())) return false;
  return Date.now() > due.getTime();
}
