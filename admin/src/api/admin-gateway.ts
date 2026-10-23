import type { ApiEnvelope } from './envelope';
import { unwrap } from './envelope';
import { applyMutation, fromListRow } from '../models/feedback';
import type { FeedbackIssueType, FeedbackItem, FeedbackPriority, FeedbackStatus } from '../models/feedback';

export type { FeedbackItem as AdminFeedback, FeedbackIssueType, FeedbackPriority, FeedbackStatus } from '../models/feedback';

/** Wire shape of one row from GET /admin/feedback — LocalAdminFeedbackQuery::present_row(). */
export interface FeedbackListRow {
  uuid: string;
  page: { canonicalUrl: string; pageKey: string };
  content: string;
  status: FeedbackStatus;
  priority: FeedbackPriority;
  issueType: FeedbackIssueType;
  author: { uuid: string; displayName: string };
  assignee: { id: number } | null;
  dueDateUtc: string | null;
  dueDateLocalDay: string | null;
  metadata?: Record<string, string>;
  replyCount: number;
  attachmentCount: number;
  recordVersion: number;
  createdAt: string;
  updatedAt: string;
  extensions?: Record<string, unknown>;
}

/**
 * Wire shape of FeedbackPresenter::present() — used both by every feedback
 * PATCH response and by the admin detail endpoint's `feedback` field (see
 * detail-gateway.ts). Only the fields this admin panel actually reads.
 */
export interface PresentedFeedback {
  uuid: string;
  status: FeedbackStatus;
  priority: FeedbackPriority;
  issueType: FeedbackIssueType;
  content: string;
  assignee: { id: number } | null;
  dueDate: string | null;
  dueDateLocalDay: string | null;
  author: { identity: string; displayName: string };
  metadata?: Record<string, string>;
  replyCount: number;
  recordVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackFilters {
  q: string;
  status: '' | FeedbackStatus;
  priority: '' | FeedbackPriority;
  issueType: '' | FeedbackIssueType;
  assignee?: number;
  dueFrom?: string;
  dueTo?: string;
  sort: 'newest' | 'oldest' | 'priority_high' | 'priority_low';
  page: number;
  /** Query parameters contributed by a board-toolbar extension; the server resolves them (see `vifee_admin_feedback_filters`). */
  extensionQuery?: Record<string, string>;
}
export interface FeedbackResult { items: FeedbackItem[]; total: number; page: number; perPage: number; totalPages: number; statusCounts: Record<string, number>; truncated: boolean; }
interface FeedbackListMeta { total: number; page: number; perPage: number; totalPages: number; statusCounts: Record<string, number>; truncated?: boolean; }

export async function fetchFeedback(filters: FeedbackFilters, signal?: AbortSignal, overrides?: { perPage?: number }): Promise<FeedbackResult> {
  const query = new URLSearchParams({ page: String(filters.page), perPage: String(overrides?.perPage ?? 20), sort: filters.sort });
  if (filters.q) query.set('q', filters.q);
  if (filters.status) query.set('status', filters.status);
  if (filters.priority) query.set('priority', filters.priority);
  if (filters.issueType) query.set('issueType', filters.issueType);
  if (filters.assignee) query.set('assignee', String(filters.assignee));
  if (filters.dueFrom) query.set('dueFrom', filters.dueFrom);
  if (filters.dueTo) query.set('dueTo', filters.dueTo);
  for (const [key, value] of Object.entries(filters.extensionQuery ?? {})) query.set(key, value);
  const response = await window.wp.apiFetch<ApiEnvelope<FeedbackListRow[], FeedbackListMeta>>({ path: `${window.vifeeAdminConfig.apiPath}?${query}`, signal });
  const items = unwrap(response).map(fromListRow);
  return { items, total: response.meta.total, page: response.meta.page, perPage: response.meta.perPage, totalPages: response.meta.totalPages, statusCounts: response.meta.statusCounts ?? {}, truncated: response.meta.truncated ?? false };
}

export async function updateFeedbackStatus(item: FeedbackItem, status: FeedbackStatus): Promise<FeedbackItem> {
  const response = await window.wp.apiFetch<ApiEnvelope<PresentedFeedback>>({
    path: `/vifee/v1/feedback/${encodeURIComponent(item.uuid)}`,
    method: 'PATCH',
    headers: { 'If-Match': String(item.recordVersion), 'X-Vifee-Version': String(item.recordVersion) },
    data: { status },
  });
  return applyMutation(item, unwrap(response));
}

export async function updateAssignment(
  item: FeedbackItem,
  changes: { assignee?: number | null; dueDate?: string | null }
): Promise<FeedbackItem> {
  const response = await window.wp.apiFetch<ApiEnvelope<PresentedFeedback>>({
    path: `/vifee/v1/feedback/${encodeURIComponent(item.uuid)}`,
    method: 'PATCH',
    headers: { 'If-Match': String(item.recordVersion), 'X-Vifee-Version': String(item.recordVersion) },
    data: changes,
  });
  return applyMutation(item, unwrap(response));
}

export function isConflict(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: string; status?: number; error?: { code?: string } };
  return candidate.code === 'conflict' || candidate.status === 409 || candidate.error?.code === 'conflict';
}
