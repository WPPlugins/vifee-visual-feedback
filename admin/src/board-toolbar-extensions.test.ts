import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FeedbackFilters } from './api/admin-gateway';
import { getBoardToolbarSections } from './board-toolbar-extensions';

const context = { filters: {} as FeedbackFilters, update: vi.fn(), updateMany: vi.fn() };

describe('getBoardToolbarSections', () => {
  beforeEach(() => {
    window.wp.hooks = { applyFilters: vi.fn() } as unknown as Window['wp']['hooks'];
  });

  it('calls applyFilters with the hook name, an empty default, and the context', () => {
    (window.wp.hooks.applyFilters as ReturnType<typeof vi.fn>).mockReturnValue([]);

    getBoardToolbarSections(context);

    expect(window.wp.hooks.applyFilters).toHaveBeenCalledWith('vifee_board_toolbar_sections', [], context);
  });

  it('returns exactly what applyFilters returns', () => {
    const sections = [{ key: 'test', render: () => null }];
    (window.wp.hooks.applyFilters as ReturnType<typeof vi.fn>).mockReturnValue(sections);

    expect(getBoardToolbarSections(context)).toBe(sections);
  });

  it('returns an empty array when nothing is registered (real applyFilters, no mock)', () => {
    // Mirrors a bare WordPress install with nothing hooked: applyFilters
    // returns its default value untouched. Same minimal stand-in used by
    // detail-drawer-extensions.test.ts (no @wordpress/hooks dependency in
    // this project — see the part 1/4 detail-drawer design doc §2).
    window.wp.hooks = { applyFilters: (_name: string, value: unknown) => value };

    expect(getBoardToolbarSections(context)).toEqual([]);
  });
});
