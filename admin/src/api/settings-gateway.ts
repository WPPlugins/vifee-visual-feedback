import type { ApiEnvelope } from './envelope';
import { ApiError, unwrap } from './envelope';

export type NotificationMode = 'immediate' | 'daily' | 'smart' | 'off';

/** Mirrors the server's AdminSettingsView (GET/PATCH /vifee/v1/admin/settings). */
export interface AdminSettingsView {
  general: { deleteDataOnUninstall: boolean };
  notifications: { mode: NotificationMode; recipients: string; guestReplies: boolean };
  privacy: { maskFields: boolean; maskText: boolean; maskSelectors: string; autoScreenshot: boolean };
}

export type AdminSettingsPatch = {
  general?: { deleteDataOnUninstall?: boolean };
  notifications?: { mode?: NotificationMode; recipients?: string; guestReplies?: boolean };
  privacy?: Partial<AdminSettingsView['privacy']>;
};

/**
 * Thrown on HTTP 400 `validation_failed`: carries the per-field message map
 * from `meta.errors` keyed by dotted paths (`notifications.mode`), so views
 * can place each message next to its own control.
 */
export class SettingsValidationError extends Error {
  readonly errors: Record<string, string>;
  constructor(errors: Record<string, string>) {
    super('Some settings were not valid.');
    this.name = 'SettingsValidationError';
    this.errors = errors;
  }
}

const path = '/vifee/v1/admin/settings';

export async function fetchSettings(signal?: AbortSignal): Promise<AdminSettingsView> {
  const response = await window.wp.apiFetch<ApiEnvelope<AdminSettingsView>>({ path, signal });
  return unwrap(response);
}

/**
 * PATCHes only the dirty fields the caller assembled and returns the fresh
 * server view. apiFetch surfaces non-2xx bodies as thrown values whose shape
 * varies by runtime path, so the same envelope interpretation runs on both
 * the resolved and the rejected side before anything reaches the view.
 */
export async function saveSettings(patch: AdminSettingsPatch): Promise<AdminSettingsView> {
  try {
    const response = await window.wp.apiFetch<ApiEnvelope<AdminSettingsView>>({ path, method: 'PATCH', data: patch });
    return interpret(response);
  } catch (reason) {
    throw interpret(reason);
  }
}

function interpret(candidate: unknown): AdminSettingsView {
  const errors = validationErrors(candidate);
  if (errors) throw new SettingsValidationError(errors);
  if (!candidate || typeof candidate !== 'object' || !('data' in candidate)) {
    // Plain runtime rejection — rethrow unchanged so apiErrorMessage() keeps
    // working with real Error instances.
    throw candidate;
  }
  return unwrap(candidate as ApiEnvelope<AdminSettingsView>);
}

function validationErrors(candidate: unknown): Record<string, string> | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const envelope = candidate as { error?: { code?: string }; meta?: { errors?: Record<string, string> } };
  if (envelope.error?.code !== 'validation_failed') return null;
  return envelope.meta?.errors ?? {};
}
