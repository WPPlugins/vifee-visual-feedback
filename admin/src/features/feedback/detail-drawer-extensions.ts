import type { AdminFeedback } from '../../api/admin-gateway';
import type { FeedbackDetail } from '../../api/detail-gateway';

export interface DetailDrawerSection {
  key: string;
  render: () => JSX.Element;
}

/**
 * Extension point for a companion plugin (PRO) to inject UI into the
 * feedback detail drawer without this plugin knowing what it is. Free ships
 * no listener for this filter — `apply_filters`'s PHP equivalent, `[]`, is
 * what a bare WordPress install returns for a filter nobody hooked.
 */
export function getDetailDrawerSections(item: AdminFeedback, detail: FeedbackDetail | null): DetailDrawerSection[] {
  return window.wp.hooks.applyFilters('vifee_detail_drawer_sections', [], item, detail) as DetailDrawerSection[];
}

export interface DetailDrawerField {
  key: string;
  label: string;
  render: () => JSX.Element | null;
}

/** Extra rows for the drawer's key–value list, e.g. PRO's revision round. */
export function getDetailDrawerFields(item: AdminFeedback): DetailDrawerField[] {
  return window.wp.hooks.applyFilters('vifee_detail_drawer_fields', [], item) as DetailDrawerField[];
}
