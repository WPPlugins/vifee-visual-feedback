import { __, sprintf } from '@wordpress/i18n';
import { canTriage } from '../../lib/access';
import { getCardBadges } from '../kanban/card-badges';
import type { AdminFeedback } from '../../api/admin-gateway';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { EmptyState } from '../../components/ui/empty-state';
import { formatDue, isOverdue, pageLabel, PRIORITY_LABELS, siteUrl, statusChipStyle, statusLabel, userName } from '../../lib/labels';

export function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}): JSX.Element {
  return (
    <nav className="vifee-admin__pager" aria-label={__('Feedback pages', 'vifee-visual-feedback')}>
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {__('Previous', 'vifee-visual-feedback')}
      </button>
      <span>{sprintf(__('Page %1$d of %2$d', 'vifee-visual-feedback'), page, totalPages)}</span>
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        {__('Next', 'vifee-visual-feedback')}
      </button>
    </nav>
  );
}

export function FeedbackTable({
  items,
  onOpen,
  onRestore,
  pendingUuid,
}: {
  items: AdminFeedback[];
  onOpen: (item: AdminFeedback) => void;
  onRestore: (item: AdminFeedback) => void;
  pendingUuid: string;
}): JSX.Element {
  const triage = canTriage();
  if (!items.length) {
    return (
      <EmptyState icon="board" title={__('No feedback', 'vifee-visual-feedback')}>
        {__('Change the filters or create your first review link to start collecting feedback.', 'vifee-visual-feedback')}
      </EmptyState>
    );
  }

  return (
    <div className="vifee-admin__table-wrap">
      <table className="widefat vifee-admin__table">
        <thead>
          <tr>
            <th>{__('Feedback', 'vifee-visual-feedback')}</th>
            <th>{__('Status', 'vifee-visual-feedback')}</th>
            <th>{__('Priority', 'vifee-visual-feedback')}</th>
            {triage && <th>{__('Assignee', 'vifee-visual-feedback')}</th>}
            {triage && <th>{__('Due', 'vifee-visual-feedback')}</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.uuid}>
              <td>
                <button type="button" className="vifee-admin__row-button" onClick={() => onOpen(item)}>
                  {item.content}
                </button>
                {siteUrl(item.page.canonicalUrl) ? (
                  <a href={siteUrl(item.page.canonicalUrl)} target="_blank" rel="noreferrer">
                    {pageLabel(item.page.canonicalUrl)}
                  </a>
                ) : (
                  <span>{pageLabel(item.page.canonicalUrl)}</span>
                )}
                {getCardBadges(item).map((badge) => (
                  <span key={badge.key} className="vifee-card-badge" title={badge.title}>{badge.label}</span>
                ))}
              </td>
              <td>
                <Badge kind="status" value={item.status} style={statusChipStyle(item.status)}>{statusLabel(item.status)}</Badge>
                {item.status === 'archived' && (
                  <Button className="vifee-admin__restore" disabled={pendingUuid === item.uuid} onClick={() => onRestore(item)}>
                    {__('Restore', 'vifee-visual-feedback')}
                  </Button>
                )}
              </td>
              <td>
                <Badge kind="priority" value={item.priority}>{PRIORITY_LABELS[item.priority]}</Badge>
              </td>
              {triage && (
              <td>
                {item.assigneeId !== null && <span title={userName(item.assigneeId)}>{userName(item.assigneeId)}</span>}
              </td>
              )}
              {triage && (
              <td>
                {/* The due badge carries its own `--due`/`--overdue` modifier
                    pair, which the Badge kinds do not model — kept as a span. */}
                {item.dueDateUtc && item.dueDateLocalDay && (
                  <span className={`vifee-badge vifee-badge--due${isOverdue(item.dueDateUtc) ? ' vifee-badge--overdue' : ''}`}>
                    <time dateTime={item.dueDateUtc}>{formatDue(item.dueDateLocalDay)}</time>
                  </span>
                )}
              </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
