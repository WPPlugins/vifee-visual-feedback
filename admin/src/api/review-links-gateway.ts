import type { ApiEnvelope } from './envelope';
import { unwrap } from './envelope';

export type WidgetMode = 'comment' | 'view' | 'clean';
export type LinkScope = 'site' | 'page';

export interface LinkOptions {
  canView: boolean;
  canComment: boolean;
  widgetMode: WidgetMode;
  scope: LinkScope;
  pageKey?: string | null;
  extensions?: Record<string, unknown>;
}
export interface ReviewLink extends LinkOptions {
  uuid: string;
  createdAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  recipientName: string;
  createdBy: { id: number; displayName: string };
}
export interface CreatedReviewLink extends ReviewLink { token: string; url: string; }
const path = '/vifee/v1/admin/review-links';

export async function fetchReviewLinks(): Promise<ReviewLink[]> {
  const response = await window.wp.apiFetch<ApiEnvelope<ReviewLink[]>>({ path });
  return unwrap(response);
}

export async function createReviewLink(expiresAt: string | null, recipientName: string, options?: Partial<LinkOptions>): Promise<CreatedReviewLink> {
  const data = {
    expiresAt,
    recipientName,
    canView: options?.canView ?? true,
    canComment: options?.canComment ?? true,
    widgetMode: options?.widgetMode ?? 'comment',
    scope: options?.scope ?? 'site',
    ...(options?.pageKey ? { pageKey: options.pageKey } : {}),
    ...(options?.extensions && Object.keys(options.extensions).length > 0 ? { extensions: options.extensions } : {}),
  };
  const response = await window.wp.apiFetch<ApiEnvelope<CreatedReviewLink>>({ path, method: 'POST', data });
  return unwrap(response);
}

export async function deleteReviewLink(uuid: string): Promise<void> {
  await window.wp.apiFetch<ApiEnvelope<null>>({ path: `${path}/${encodeURIComponent(uuid)}?permanent=1`, method: 'DELETE' });
}

export async function revokeReviewLink(uuid: string): Promise<ReviewLink> {
  const response = await window.wp.apiFetch<ApiEnvelope<ReviewLink>>({ path: `${path}/${encodeURIComponent(uuid)}`, method: 'DELETE' });
  return unwrap(response);
}
