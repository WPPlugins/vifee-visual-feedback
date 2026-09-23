import type { AdminFeedback } from '../../api/admin-gateway';

export interface CardBadge {
  key: string;
  label: string;
  title?: string;
}

/** Extension point for a companion plugin (PRO) to add small labels to a feedback card and list row. */
export function getCardBadges(item: AdminFeedback): CardBadge[] {
  return window.wp.hooks.applyFilters('vifee_feedback_card_badges', [], item) as CardBadge[];
}
