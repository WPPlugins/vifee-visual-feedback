import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AdminFeedback } from '../../api/admin-gateway';
import { getCardBadges } from './card-badges';

const item = { uuid: 'a-uuid' } as AdminFeedback;

describe('getCardBadges', () => {
  beforeEach(() => {
    window.wp.hooks = { applyFilters: vi.fn() } as unknown as Window['wp']['hooks'];
  });

  it('asks the vifee_feedback_card_badges filter with an empty default and the item', () => {
    (window.wp.hooks.applyFilters as ReturnType<typeof vi.fn>).mockReturnValue([]);

    getCardBadges(item);

    expect(window.wp.hooks.applyFilters).toHaveBeenCalledWith('vifee_feedback_card_badges', [], item);
  });

  it('returns no badges when nothing is registered', () => {
    window.wp.hooks = { applyFilters: (_name: string, value: unknown) => value };

    expect(getCardBadges(item)).toEqual([]);
  });
});
