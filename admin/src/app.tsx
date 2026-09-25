import { __, _n, sprintf } from '@wordpress/i18n';
import type { AdminFeedback, FeedbackFilters } from './api/admin-gateway';
import { getBoardToolbarSections } from './board-toolbar-extensions';
import { Skeleton } from './components/ui/skeleton';
import { DetailDrawer } from './features/feedback/detail-drawer';
import { FeedbackTable, Pager } from './features/feedback/feedback-table';
import { useFeedbackList } from './features/feedback/use-feedback-list';
import { useFeedbackMutations } from './features/feedback/use-feedback-mutations';
import { startAutoRefresh } from './features/feedback/auto-refresh';
import { FilterBar } from './features/filters/filter-bar';
import { Kanban } from './features/kanban/kanban';
import { WORKFLOW_STATUSES } from './lib/labels';
import type { ShellApi } from './shell/app-shell';
import { defaultFilters, parseQuery, pushQuery, replaceQuery } from './state/query-state';

export function App({ countSlot }: Partial<ShellApi> = {}): JSX.Element {
  const { useEffect, useMemo, useRef, useState } = window.wp.element;
  const [filters, setFilters] = useState<FeedbackFilters>(parseQuery(window.location.search));
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [selected, setSelected] = useState<AdminFeedback | null>(null);
  const [refresh, setRefresh] = useState(0);
  const {
    items, total, totalPages, statusCounts, loading, error, truncated,
    setItems, setStatusCounts, setTotal, setError, requestToken, silentRefresh,
  } = useFeedbackList(filters, view, refresh);
  const boardItems = useMemo(() => items.filter((item) => item.status !== 'archived'), [items]);
  // The kanban hides archived rows client-side, so the cap banner's "of M"
  // denominator must exclude the archived rows inside the fetched window too.
  const boardTotal = Math.max(0, total - (items.length - boardItems.length));
  const DEFAULT_STATUS = WORKFLOW_STATUSES.find((s) => s.isDefault)?.value ?? WORKFLOW_STATUSES[0]?.value ?? 'open';
  const { move, changeAssignment, restore, pendingUuid, announcement } = useFeedbackMutations({
    items, statusCounts, filters, defaultStatus: DEFAULT_STATUS,
    setItems, setStatusCounts, setTotal, setError, setSelected, setRefresh, requestToken,
  });
  const busy = useRef(false);
  busy.current = '' !== pendingUuid;
  const refreshQuietly = useRef(silentRefresh);
  refreshQuietly.current = silentRefresh;
  useEffect(
    () => startAutoRefresh(() => refreshQuietly.current(() => busy.current), { intervalMs: 30000, isPaused: () => busy.current }),
    []
  );

  useEffect(() => {
    const restore = () => setFilters(parseQuery(window.location.search));
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  const updateFilter = <K extends keyof FeedbackFilters>(key: K, value: FeedbackFilters[K]) => {
    const next = { ...filters, [key]: value, page: 1 };
    if (key === 'q') replaceQuery(next);
    else pushQuery(next);
    setFilters(next);
  };

  const changePage = (page: number) => {
    const next = { ...filters, page };
    pushQuery(next);
    setFilters(next);
  };

  const switchView = (nextView: 'kanban' | 'list') => {
    if (view === nextView) return;
    setView(nextView);
    changePage(1);
  };

  const resetFilters = () => {
    pushQuery(defaultFilters);
    setFilters(defaultFilters);
  };

  /**
   * Like updateFilter, but sets several fields in one state update. Needed
   * by board-toolbar extensions (see BoardToolbarContext) that must change
   * more than one filter atomically, where two sequential updateFilter()
   * calls would have the second overwrite the first (both read the same
   * stale `filters` closure).
   */
  const updateMany = (patch: Partial<FeedbackFilters>) => {
    const next = { ...filters, ...patch, page: 1 };
    pushQuery(next);
    setFilters(next);
  };

  const boardToolbarContext = { filters, update: updateFilter, updateMany };
  const boardToolbarSections = getBoardToolbarSections(boardToolbarContext);

  return (
    <main className="vifee-admin">
      {/* The brand masthead (logo and count slot) lives in the app
      shell on every screen; the board only projects its live count pill into
      the shell's slot. When no shell is present (standalone mount), the pill
      renders inline so the count stays visible and testable. */}
      {countSlot
        ? (window.wp.element.createPortal(
            <span className="vifee-admin__total">{sprintf(_n('%d item', '%d items', total, 'vifee-visual-feedback'), total)}</span>,
            countSlot,
          ) as unknown as JSX.Element)
        : (
          <span className="vifee-admin__total" aria-live="polite">
            {sprintf(_n('%d item', '%d items', total, 'vifee-visual-feedback'), total)}
          </span>
        )}

      <section className="vifee-admin__overview" aria-label={__('Feedback summary', 'vifee-visual-feedback')}>
        {WORKFLOW_STATUSES.map((status) => (
          <div key={status.value}>
            <span>{status.label}</span>
            <strong>{statusCounts[status.value] ?? 0}</strong>
          </div>
        ))}
      </section>

      <section className="vifee-admin__workspace">
        <FilterBar filters={filters} update={updateFilter} reset={resetFilters}>
        {boardToolbarSections.map((section) => (
          <div className="vifee-admin__board-extension" key={section.key}>
            {section.render(boardToolbarContext)}
          </div>
        ))}

        <div className="vifee-admin__view-switch" aria-label={__('Feedback view', 'vifee-visual-feedback')}>
          <button type="button" aria-pressed={view === 'kanban'} onClick={() => switchView('kanban')}>
            {__('Kanban', 'vifee-visual-feedback')}
          </button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => switchView('list')}>
            {__('List', 'vifee-visual-feedback')}
          </button>
        </div>
        </FilterBar>

        <div className="screen-reader-text" aria-live="polite">
          {announcement}
        </div>

        {error && (
          <div className="notice notice-error inline" role="alert">
            <p>{error}</p>
          </div>
        )}

        {!loading && view === 'kanban' && truncated && (
          <div className="vifee-admin__cap-banner" role="status">
            <span>
              {sprintf(__('Showing %1$d of %2$d items. Narrow the filters to see more.', 'vifee-visual-feedback'), boardItems.length, boardTotal)}
            </span>
            <button type="button" onClick={() => switchView('list')}>
              {__('Switch to list view', 'vifee-visual-feedback')}
            </button>
          </div>
        )}

        {loading ? (
          <div className="vifee-admin__loading-state" role="status">
            <span className="screen-reader-text">{__('Loading feedback…', 'vifee-visual-feedback')}</span>
            <Skeleton lines={4} height={64} />
          </div>
        ) : view === 'kanban' ? (
          <Kanban
            items={boardItems}
            pendingUuid={pendingUuid}
            onMove={move}
            onArchive={(item) => move(item, 'archived')}
            onOpen={setSelected}
          />
        ) : (
          <FeedbackTable items={items} onOpen={setSelected} onRestore={restore} pendingUuid={pendingUuid} />
        )}

        {!loading && view === 'list' && totalPages > 1 && (
          <Pager page={filters.page} totalPages={totalPages} onChange={changePage} />
        )}
      </section>

      {selected && (
        <DetailDrawer
          item={selected}
          onClose={() => setSelected(null)}
          onChangeAssignment={changeAssignment}
          assignmentPending={pendingUuid === selected.uuid}
          onRestore={restore}
          restorePending={pendingUuid === selected.uuid}
          onReplied={() => setRefresh((current) => current + 1)}
        />
      )}
    </main>
  );
}
