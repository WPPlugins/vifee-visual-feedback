import { afterEach, describe, expect, it, vi } from 'vitest';

async function labels(issueTypes?: unknown) {
  vi.resetModules();
  (window as unknown as { vifeeAdminConfig: unknown }).vifeeAdminConfig = issueTypes ? { schemas: { issueTypes } } : {};
  return import('./labels');
}

afterEach(() => {
  delete (window as unknown as { vifeeAdminConfig?: unknown }).vifeeAdminConfig;
});

describe('issue types', () => {
  it('falls back to the four free types', async () => {
    const { ISSUE_TYPE_OPTIONS, issueTypeStyle } = await labels();

    expect(ISSUE_TYPE_OPTIONS.map((t) => t.value)).toEqual(['bug', 'task', 'question', 'idea']);
    expect(issueTypeStyle('bug')).toBeUndefined();
  });

  it('takes custom types, labels and colours from the page config', async () => {
    const { ISSUE_TYPE_OPTIONS, issueTypeLabel, issueTypeStyle } = await labels([
      { key: 'story', label: '<b>Story</b>', color: '#1d4ed8' },
      { key: 'bug', label: 'Bug', color: '#dc2626' },
    ]);

    expect(ISSUE_TYPE_OPTIONS.map((t) => t.value)).toEqual(['story', 'bug']);
    expect(issueTypeLabel('story')).toBe('<b>Story</b>');
    expect(issueTypeStyle('story')).toEqual({ color: '#1d4ed8', background: 'color-mix(in srgb, #1d4ed8 10%, #ffffff)' });
    expect(issueTypeStyle('bug')).toBeUndefined();
  });

  it('shows the key of a type that is no longer configured', async () => {
    const { issueTypeLabel, issueTypeStyle } = await labels([{ key: 'story', label: 'Story', color: '#1d4ed8' }]);

    expect(issueTypeLabel('epic')).toBe('epic');
    expect(issueTypeStyle('epic')).toBeUndefined();
  });

  it('drops an issue type filter that no longer exists', async () => {
    await labels([{ key: 'story', label: 'Story', color: '#1d4ed8' }]);
    const { parseQuery } = await import('../state/query-state');

    expect(parseQuery('?issueType=story').issueType).toBe('story');
    expect(parseQuery('?issueType=idea').issueType).toBe('');
  });
});
