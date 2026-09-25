import { afterEach, describe, expect, it } from 'vitest';
import { allowedRoutes, canTriage } from './access';

function config(access?: unknown): void {
  (window as unknown as { vifeeAdminConfig: unknown }).vifeeAdminConfig = access ? { access } : {};
}

afterEach(() => {
  delete (window as unknown as { vifeeAdminConfig?: unknown }).vifeeAdminConfig;
});

describe('access', () => {
  it('shows every screen when the page gives no access', () => {
    config();
    expect(allowedRoutes()).toEqual(['board', 'links', 'export', 'settings']);
    expect(canTriage()).toBe(true);
  });

  it('shows only the screens the page allows', () => {
    config({ level: 'manager', routes: ['board', 'links'] });
    expect(allowedRoutes()).toEqual(['board', 'links']);
    expect(canTriage()).toBe(true);
  });

  it('keeps clients away from triage', () => {
    config({ level: 'client', routes: ['board'] });
    expect(canTriage()).toBe(false);
  });
});
