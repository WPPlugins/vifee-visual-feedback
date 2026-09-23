import { __ } from '@wordpress/i18n';
import type { AdminFeedback, FeedbackFilters } from '../../api/admin-gateway';
import { fetchFeedback } from '../../api/admin-gateway';
import { apiErrorMessage } from '../../lib/labels';

export interface FeedbackListState {
  items: AdminFeedback[];
  total: number;
  totalPages: number;
  statusCounts: Record<string, number>;
  loading: boolean;
  error: string;
  truncated: boolean;
}

export interface FeedbackListActions {
  setItems: (updater: AdminFeedback[] | ((current: AdminFeedback[]) => AdminFeedback[])) => void;
  setStatusCounts: (updater: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void;
  setTotal: (updater: number | ((current: number) => number)) => void;
  setError: (value: string) => void;
  /** Current-request generation, for mutation handlers to guard a rollback against (see use-feedback-mutations.ts's move/changeAssignment/restore). */
  requestToken: { current: number };
}

/** Owns the debounced, abortable list fetch. */
export function useFeedbackList(
  filters: FeedbackFilters,
  view: 'kanban' | 'list',
  refresh: number
): FeedbackListState & FeedbackListActions {
  const { useEffect, useMemo, useRef, useState } = window.wp.element;
  const [items, setItems] = useState<AdminFeedback[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [truncated, setTruncated] = useState(false);
  const requestToken = useRef(0);
  const requestKey = useMemo(() => JSON.stringify({ filters, refresh, view }), [filters, refresh, view]);

  useEffect(() => {
    const controller = new AbortController();
    requestToken.current += 1;
    setLoading(true);
    setError('');
    const delay = window.setTimeout(
      () =>
        fetchFeedback(filters, controller.signal, view === 'kanban' ? { perPage: 500 } : undefined)
          .then((result) => {
            setItems(result.items);
            setTotal(result.total);
            setTotalPages(result.totalPages);
            setStatusCounts(result.statusCounts);
            setTruncated(result.truncated);
          })
          .catch((reason: unknown) => {
            if (!controller.signal.aborted) {
              setError(apiErrorMessage(reason, __('Failed to fetch feedback.', 'vifee-visual-feedback')));
            }
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoading(false);
          }),
      filters.q ? 250 : 0
    );
    return () => {
      window.clearTimeout(delay);
      controller.abort();
    };
  }, [requestKey]);

  return { items, total, totalPages, statusCounts, loading, error, truncated, setItems, setStatusCounts, setTotal, setError, requestToken };
}
