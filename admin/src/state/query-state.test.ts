import { afterEach, describe, expect, it, vi } from 'vitest';

async function queryState(priorities?: string[]) {
  vi.resetModules();
  (window as unknown as { vifeeAdminConfig: unknown }).vifeeAdminConfig = priorities ? { schemas: { priorities } } : {};
  return import('./query-state');
}

afterEach(() => {
  delete (window as unknown as { vifeeAdminConfig?: unknown }).vifeeAdminConfig;
});

describe('priority filter in the URL', () => {
  it('keeps a priority the page config knows', async () => {
    const { parseQuery } = await queryState(['low', 'critical']);

    expect(parseQuery('?priority=critical').priority).toBe('critical');
  });

  it('drops a priority the page config does not know', async () => {
    const { parseQuery } = await queryState(['low', 'critical']);

    expect(parseQuery('?priority=urgent').priority).toBe('');
  });

  it('falls back to the four free priorities without config', async () => {
    const { parseQuery } = await queryState();

    expect(parseQuery('?priority=urgent').priority).toBe('urgent');
  });
});
