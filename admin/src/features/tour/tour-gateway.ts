import type { ApiEnvelope } from '../../api/envelope';
import { unwrap } from '../../api/envelope';

/** Mirrors the server's TourService view (GET/PATCH /vifee/v1/admin/tour). */
export interface TourProgressView {
  completed: boolean;
}

const path = '/vifee/v1/admin/tour';

export async function fetchTourProgress(): Promise<TourProgressView> {
  const response = await window.wp.apiFetch<ApiEnvelope<TourProgressView>>({ path });
  return unwrap(response);
}

export async function completeTour(): Promise<TourProgressView> {
  const response = await window.wp.apiFetch<ApiEnvelope<TourProgressView>>({
    path,
    method: 'PATCH',
    data: { completed: true },
  });
  return unwrap(response);
}

export async function resetTourProgress(): Promise<TourProgressView> {
  const response = await window.wp.apiFetch<ApiEnvelope<TourProgressView>>({
    path,
    method: 'PATCH',
    data: { reset: true },
  });
  return unwrap(response);
}
