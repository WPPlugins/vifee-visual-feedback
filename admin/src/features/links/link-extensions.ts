import type { ReviewLink } from '../../api/review-links-gateway';

export interface LinkFormContext {
  values: Record<string, unknown>;
  set: (key: string, value: unknown) => void;
}

export interface LinkFormSection {
  key: string;
  render: (context: LinkFormContext) => JSX.Element;
}

export interface LinkBadge {
  key: string;
  label: string;
  title?: string;
}

/**
 * Extension point for a companion plugin (PRO) to add fields to the new-link
 * form. Values set through the context are sent as `extensions` and reach the
 * server-side `vifee_review_link_created` action.
 */
export function getLinkFormSections(context: LinkFormContext): LinkFormSection[] {
  return window.wp.hooks.applyFilters('vifee_review_link_form_sections', [], context) as LinkFormSection[];
}

/** Extension point for labels next to a link's access badges. */
export function getLinkBadges(link: ReviewLink): LinkBadge[] {
  return window.wp.hooks.applyFilters('vifee_review_link_badges', [], link) as LinkBadge[];
}
