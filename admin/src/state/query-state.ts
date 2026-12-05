import type { FeedbackFilters, FeedbackPriority, FeedbackStatus } from '../api/admin-gateway';
import { ISSUE_TYPE_OPTIONS } from '../lib/labels';

export const defaultFilters: FeedbackFilters = { q: '', status: '', priority: '', issueType: '', sort: 'newest', page: 1 };
const FALLBACK_STATUS_KEYS = ['open', 'in_progress', 'verification', 'resolved', 'archived'];
const statuses: string[] = (() => {
  const raw = window.vifeeAdminConfig?.schemas?.statuses;
  const keys = Array.isArray(raw) && raw.length > 0 ? raw.map((s) => s.key) : FALLBACK_STATUS_KEYS;
  return keys.includes('archived') ? keys : [...keys, 'archived'];
})();
const FALLBACK_PRIORITY_KEYS = ['low', 'normal', 'high', 'urgent'];
const priorities: string[] = (() => {
  const raw = window.vifeeAdminConfig?.schemas?.priorities;
  return Array.isArray(raw) && raw.length > 0 ? raw : FALLBACK_PRIORITY_KEYS;
})();
const sorts: FeedbackFilters['sort'][] = ['newest', 'oldest', 'priority_high', 'priority_low'];

// WordPress addresses this whole admin screen as `admin.php?page=vifee`, so the
// `page` query key is already taken by WP's own routing before this app ever
// reads the URL. Using it again for pagination silently overwrote that slug
// (breaking refresh/bookmark) and, for page > 1, collided two unrelated values
// under the same key. `p` is this app's own key instead.
const PAGE_PARAM = 'p';
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseQuery(search: string): FeedbackFilters {
  const query = new URLSearchParams(search);
  const status = query.get('status') ?? '';
  const priority = query.get('priority') ?? '';
  const issueType = query.get('issueType') ?? '';
  const sort = query.get('sort') ?? '';
  const parsedPage = Number.parseInt(query.get(PAGE_PARAM) ?? '1', 10);
  const assignee = Number.parseInt(query.get('assignee') ?? '', 10);
  const dueFrom = query.get('dueFrom') ?? '';
  const dueTo = query.get('dueTo') ?? '';
  return {
    q: (query.get('q') ?? '').slice(0, 200),
    status: statuses.includes(status) ? status : '',
    priority: priorities.includes(priority) ? priority as FeedbackPriority : '',
    issueType: ISSUE_TYPE_OPTIONS.some((t) => t.value === issueType) ? issueType : '',
    assignee: Number.isSafeInteger(assignee) && assignee > 0 ? assignee : undefined,
    dueFrom: DATE_PATTERN.test(dueFrom) ? dueFrom : undefined,
    dueTo: DATE_PATTERN.test(dueTo) ? dueTo : undefined,
    sort: sorts.includes(sort as FeedbackFilters['sort']) ? sort as FeedbackFilters['sort'] : 'newest',
    page: Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1,
  };
}

/**
 * Merges the filter state into an existing query string instead of rebuilding
 * one from scratch, so `page=vifee` (and anything else this app does not own)
 * survives every filter change untouched.
 */
export function serializeQuery(filters: FeedbackFilters, currentSearch = ''): string {
  const query = new URLSearchParams(currentSearch);
  const set = (key: string, value: string) => {
    if (value) query.set(key, value);
    else query.delete(key);
  };
  set('q', filters.q);
  set('status', filters.status);
  set('priority', filters.priority);
  set('issueType', filters.issueType);
  set('assignee', filters.assignee ? String(filters.assignee) : '');
  set('dueFrom', filters.dueFrom ?? '');
  set('dueTo', filters.dueTo ?? '');
  set('sort', filters.sort !== 'newest' ? filters.sort : '');
  set(PAGE_PARAM, filters.page > 1 ? String(filters.page) : '');
  const value = query.toString();
  return value ? `?${value}` : '';
}

export function replaceQuery(filters: FeedbackFilters): void {
  writeQuery(filters, 'replaceState');
}

export function pushQuery(filters: FeedbackFilters): void {
  writeQuery(filters, 'pushState');
}

function writeQuery(filters: FeedbackFilters, method: 'pushState' | 'replaceState'): void {
  const search = serializeQuery(filters, window.location.search);
  const next = `${window.location.pathname}${search}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== next) window.history[method]({ vifee: true }, '', next);
}
