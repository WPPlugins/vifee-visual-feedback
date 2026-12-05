import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDetailDrawerFields, getDetailDrawerSections, getMentionProvider } from './detail-drawer-extensions';
import type { AdminFeedback } from '../../api/admin-gateway';
import type { FeedbackDetail } from '../../api/detail-gateway';

const item = { uuid: 'a-uuid' } as AdminFeedback;
const detail = { replies: [] } as unknown as FeedbackDetail;

describe('getDetailDrawerSections', () => {
  beforeEach(() => {
    window.wp.hooks = { applyFilters: vi.fn() };
  });

  it('calls applyFilters with the hook name, an empty default, and both arguments', () => {
    (window.wp.hooks.applyFilters as ReturnType<typeof vi.fn>).mockReturnValue([]);

    getDetailDrawerSections(item, detail);

    expect(window.wp.hooks.applyFilters).toHaveBeenCalledWith('vifee_detail_drawer_sections', [], item, detail);
  });

  it('returns exactly what applyFilters returns', () => {
    const sections = [{ key: 'test', render: () => null }];
    (window.wp.hooks.applyFilters as ReturnType<typeof vi.fn>).mockReturnValue(sections);

    expect(getDetailDrawerSections(item, detail)).toBe(sections);
  });

  it('returns an empty array when nothing is registered (real applyFilters, no mock)', () => {
    // A bare WordPress install's real wp.hooks.applyFilters returns its
    // default value untouched when no filter is registered -- reproduced
    // here directly (this project has no @wordpress/hooks dependency to
    // import for a truly real implementation; see the design doc §2).
    window.wp.hooks = { applyFilters: (_name: string, value: unknown) => value };

    expect(getDetailDrawerSections(item, null)).toEqual([]);
  });
});

describe('getDetailDrawerFields', () => {
  it('asks the vifee_detail_drawer_fields filter with an empty default and the item', () => {
    const fields = [{ key: 'round', label: 'Round', render: () => null }];
    window.wp.hooks = { applyFilters: vi.fn().mockReturnValue(fields) };

    expect(getDetailDrawerFields(item)).toBe(fields);
    expect(window.wp.hooks.applyFilters).toHaveBeenCalledWith('vifee_detail_drawer_fields', [], item);
  });
});

describe('getMentionProvider', () => {
  it('is null until an add-on hooks vifee_mention_provider', () => {
    window.wp.hooks = { applyFilters: (_name: string, value: unknown) => value };

    expect(getMentionProvider()).toBeNull();
  });

  it('returns the hooked provider', () => {
    const provider = vi.fn();
    window.wp.hooks = { applyFilters: vi.fn().mockReturnValue(provider) };

    expect(getMentionProvider()).toBe(provider);
    expect(window.wp.hooks.applyFilters).toHaveBeenCalledWith('vifee_mention_provider', null);
  });
});
