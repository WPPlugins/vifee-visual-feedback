import type { FeedbackListRow, PresentedFeedback } from '../api/admin-gateway';

export type FeedbackStatus = string;
export type FeedbackPriority = 'low' | 'normal' | 'high' | 'urgent';
export type FeedbackIssueType = 'bug' | 'task' | 'question' | 'idea';

/**
 * The one shape every admin-panel component reads. List rows, the detail
 * endpoint's `feedback` object, and PATCH mutation responses are three
 * genuinely different wire shapes (see admin-gateway.ts / detail-gateway.ts)
 * — this type and the two mapper functions below are the only place that
 * reconciles them, so a future wire-shape drift shows up as one failing
 * mapper instead of a silent field mismatch scattered across components.
 */
export interface FeedbackItem {
  uuid: string;
  page: { canonicalUrl: string; pageKey: string };
  content: string;
  status: FeedbackStatus;
  priority: FeedbackPriority;
  issueType: FeedbackIssueType;
  author: { identity: string; displayName: string };
  metadata?: Record<string, string>;
  replyCount: number;
  attachmentCount: number;
  recordVersion: number;
  createdAt: string;
  updatedAt: string;
  assigneeId: number | null;
  dueDateUtc: string | null;
  dueDateLocalDay: string | null;
  /** Add-on data attached server-side through `vifee_admin_feedback_items`. */
  extensions?: Record<string, unknown>;
}

/** Maps one row of GET /admin/feedback (the list endpoint) onto the UI model. */
export function fromListRow(row: FeedbackListRow): FeedbackItem {
  return {
    uuid: row.uuid,
    page: row.page,
    content: row.content,
    status: row.status,
    priority: row.priority,
    issueType: row.issueType,
    author: { identity: row.author.uuid, displayName: row.author.displayName },
    metadata: row.metadata,
    replyCount: row.replyCount,
    attachmentCount: row.attachmentCount,
    recordVersion: row.recordVersion,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    assigneeId: row.assignee?.id ?? null,
    dueDateUtc: row.dueDateUtc,
    dueDateLocalDay: row.dueDateLocalDay,
    extensions: row.extensions,
  };
}

/**
 * Overlays a PATCH response (FeedbackPresenter's wire shape, also used by the
 * detail endpoint's `feedback` field) onto a previously-known item. Only the
 * fields the presenter actually echoes are touched — unlike the old
 * `{...item, ...data}` spread this replaces, a field the server never sends
 * on PATCH (e.g. attachmentCount) is left as the caller already had it,
 * instead of silently becoming `undefined`.
 */
export function applyMutation(item: FeedbackItem, api: PresentedFeedback): FeedbackItem {
  return {
    ...item,
    status: api.status,
    priority: api.priority,
    issueType: api.issueType,
    content: api.content,
    author: api.author,
    metadata: api.metadata,
    replyCount: api.replyCount,
    recordVersion: api.recordVersion,
    createdAt: api.createdAt,
    updatedAt: api.updatedAt,
    assigneeId: api.assignee?.id ?? null,
    dueDateUtc: api.dueDate,
    dueDateLocalDay: api.dueDateLocalDay,
  };
}
