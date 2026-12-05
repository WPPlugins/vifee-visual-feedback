import { __ } from '@wordpress/i18n';
import type { ChangeEvent, ReactNode } from 'react';
import type { FeedbackFilters } from '../../api/admin-gateway';
import { canTriage } from '../../lib/access';
import { ARCHIVED_STATUS, ISSUE_TYPE_OPTIONS, PRIORITY_OPTIONS, WORKFLOW_STATUSES } from '../../lib/labels';

export function FilterBar({ filters, update, reset, children }: { filters: FeedbackFilters; update: <K extends keyof FeedbackFilters>(key: K, value: FeedbackFilters[K]) => void; reset: () => void; children?: ReactNode }): JSX.Element {
  const [expanded, setExpanded] = window.wp.element.useState(false);
  const triage = canTriage();
  const activeCount = [filters.status, filters.priority, filters.issueType, filters.assignee, filters.dueFrom, filters.dueTo].filter(Boolean).length;
  return <div className="vifee-admin__toolbar">
    <label className="vifee-admin__search"><span className="screen-reader-text">{__('Search feedback', 'vifee-visual-feedback')}</span><input type="search" value={filters.q} placeholder={__('Search feedback…', 'vifee-visual-feedback')} onInput={(event: ChangeEvent<HTMLInputElement>) => update('q', (event.currentTarget as HTMLInputElement).value)} /></label>
    <button type="button" className="button vifee-admin__filter-toggle" data-vifee-tour="board.filters" aria-expanded={expanded} aria-controls="vifee-feedback-filters" onClick={() => setExpanded(!expanded)}>
      {__('Filters', 'vifee-visual-feedback')}
      {activeCount > 0 && <span className="vifee-admin__filter-count">{activeCount}</span>}
    </button>
    {children}
    <div id="vifee-feedback-filters" className="vifee-admin__filters" hidden={!expanded}>
    {/* Each select needs its own aria-label: a wrapping <label> alone gets its
        accessible name computed from the label's full text plus the select's
        own current option (e.g. "StatusAll"), which breaks exact name
        lookups and confuses screen readers. */}
    <label><span>{__('Status', 'vifee-visual-feedback')}</span><select aria-label={__('Status', 'vifee-visual-feedback')} value={filters.status} onChange={(event: ChangeEvent<HTMLSelectElement>) => update('status', (event.currentTarget as HTMLSelectElement).value as FeedbackFilters['status'])}><option value="">{__('All', 'vifee-visual-feedback')}</option>{WORKFLOW_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}<option value={ARCHIVED_STATUS.value}>{ARCHIVED_STATUS.label}</option></select></label>
    <label><span>{__('Priority', 'vifee-visual-feedback')}</span><select aria-label={__('Priority', 'vifee-visual-feedback')} value={filters.priority} onChange={(event: ChangeEvent<HTMLSelectElement>) => update('priority', (event.currentTarget as HTMLSelectElement).value as FeedbackFilters['priority'])}><option value="">{__('All', 'vifee-visual-feedback')}</option>{PRIORITY_OPTIONS.map((priority) => <option key={priority.value} value={priority.value}>{priority.label}</option>)}</select></label>
    <label><span>{__('Issue type', 'vifee-visual-feedback')}</span><select aria-label={__('Issue type', 'vifee-visual-feedback')} value={filters.issueType} onChange={(event: ChangeEvent<HTMLSelectElement>) => update('issueType', (event.currentTarget as HTMLSelectElement).value as FeedbackFilters['issueType'])}><option value="">{__('All', 'vifee-visual-feedback')}</option>{ISSUE_TYPE_OPTIONS.map((issueType) => <option key={issueType.value} value={issueType.value}>{issueType.label}</option>)}</select></label>
    {triage && <label><span>{__('Assignee', 'vifee-visual-feedback')}</span><select aria-label={__('Assignee', 'vifee-visual-feedback')} value={filters.assignee ? String(filters.assignee) : ''} onChange={(event: ChangeEvent<HTMLSelectElement>) => { const raw = (event.currentTarget as HTMLSelectElement).value; update('assignee', raw === '' ? undefined : Number(raw)); }}><option value="">{__('All', 'vifee-visual-feedback')}</option>{window.vifeeAdminConfig.users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select></label>}
    {triage && <label><span>{__('Due from', 'vifee-visual-feedback')}</span><input type="date" aria-label={__('Due from', 'vifee-visual-feedback')} value={filters.dueFrom ?? ''} onChange={(event: ChangeEvent<HTMLInputElement>) => update('dueFrom', (event.currentTarget as HTMLInputElement).value)} /></label>}
    {triage && <label><span>{__('Due to', 'vifee-visual-feedback')}</span><input type="date" aria-label={__('Due to', 'vifee-visual-feedback')} value={filters.dueTo ?? ''} onChange={(event: ChangeEvent<HTMLInputElement>) => update('dueTo', (event.currentTarget as HTMLInputElement).value)} /></label>}
    <label><span>{__('Sort by', 'vifee-visual-feedback')}</span><select aria-label={__('Sort by', 'vifee-visual-feedback')} value={filters.sort} onChange={(event: ChangeEvent<HTMLSelectElement>) => update('sort', (event.currentTarget as HTMLSelectElement).value as FeedbackFilters['sort'])}><option value="newest">{__('Newest', 'vifee-visual-feedback')}</option><option value="oldest">{__('Oldest', 'vifee-visual-feedback')}</option><option value="priority_high">{__('Highest priority', 'vifee-visual-feedback')}</option><option value="priority_low">{__('Lowest priority', 'vifee-visual-feedback')}</option></select></label>
    <button type="button" className="button" onClick={reset}>{__('Clear', 'vifee-visual-feedback')}</button>
    </div>
  </div>;
}
