import type { FeedbackFilters } from './api/admin-gateway';

export interface BoardToolbarContext {
  filters: FeedbackFilters;
  update: <K extends keyof FeedbackFilters>(key: K, value: FeedbackFilters[K]) => void;
  updateMany: (patch: Partial<FeedbackFilters>) => void;
}

export interface BoardToolbarSection {
  key: string;
  render: (context: BoardToolbarContext) => JSX.Element;
}

/**
 * Extension point for a companion plugin (PRO) to inject UI above the
 * feedback board — e.g. the current revision round and a close/open
 * control — without this plugin knowing what it is. Free ships no listener;
 * `apply_filters`'s PHP equivalent, `[]`, is what a bare WordPress install
 * returns for a filter nobody hooked. The context gives an extension
 * read/write access to the board's filter state (see updateMany's docblock
 * in app.tsx for why that's two functions, not one).
 */
export function getBoardToolbarSections(context: BoardToolbarContext): BoardToolbarSection[] {
  return window.wp.hooks.applyFilters('vifee_board_toolbar_sections', [], context) as BoardToolbarSection[];
}
