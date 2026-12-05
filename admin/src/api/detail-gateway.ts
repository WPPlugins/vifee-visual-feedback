import type { PresentedFeedback } from './admin-gateway';
import type { ApiEnvelope } from './envelope';
import { unwrap } from './envelope';

export interface DetailAttachment { uuid: string; mimeType: string; byteSize: number; width: number; height: number; downloadUrl: string; }
export interface DetailReply { uuid: string; content: string; author: { displayName: string }; attachments: DetailAttachment[]; createdAt: string; }
export interface ActivityEntry { uuid: string; eventType: string; actor: string; payload: Record<string, unknown>; createdAt: string; }
export interface FeedbackDetail { feedback: PresentedFeedback; replies: DetailReply[]; attachments: DetailAttachment[]; activity: ActivityEntry[]; openUrl: string; }

export async function fetchFeedbackDetail(uuid: string, signal?: AbortSignal): Promise<FeedbackDetail> {
  const response = await window.wp.apiFetch<ApiEnvelope<FeedbackDetail>>({ path: `/vifee/v1/admin/feedback/${encodeURIComponent(uuid)}`, signal });
  return unwrap(response);
}

export async function createReply(uuid: string, content: string): Promise<DetailReply> {
  const response = await window.wp.apiFetch<ApiEnvelope<DetailReply>>({
    path: `/vifee/v1/feedback/${encodeURIComponent(uuid)}/replies`,
    method: 'POST',
    data: { content },
    headers: { 'Idempotency-Key': crypto.randomUUID() },
  });
  return unwrap(response);
}
