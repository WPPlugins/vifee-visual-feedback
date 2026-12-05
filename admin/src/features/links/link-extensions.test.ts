import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReviewLink } from '../../api/review-links-gateway';
import { getLinkBadges, getLinkFormSections } from './link-extensions';

describe('link extensions', () => {
  beforeEach(() => {
    window.wp.hooks = { applyFilters: (_name: string, value: unknown) => value } as unknown as Window['wp']['hooks'];
  });

  it('asks for form sections with the context', () => {
    const applyFilters = vi.fn().mockReturnValue([]);
    window.wp.hooks = { applyFilters } as unknown as Window['wp']['hooks'];
    const context = { values: {}, set: vi.fn() };

    getLinkFormSections(context);

    expect(applyFilters).toHaveBeenCalledWith('vifee_review_link_form_sections', [], context);
  });

  it('returns nothing when no add-on is registered', () => {
    expect(getLinkFormSections({ values: {}, set: vi.fn() })).toEqual([]);
    expect(getLinkBadges({ uuid: 'l' } as ReviewLink)).toEqual([]);
  });
});
