import type { Route } from '../shell/router';

export function allowedRoutes(): Route[] {
  return window.vifeeAdminConfig.access?.routes ?? ['board', 'links', 'export', 'settings'];
}

export function canTriage(): boolean {
  return (window.vifeeAdminConfig.access?.level ?? 'admin') !== 'client';
}
