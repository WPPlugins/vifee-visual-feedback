import { __, _n, sprintf } from '@wordpress/i18n';
import type { AdminFeedback, FeedbackStatus } from '../../api/admin-gateway';
import type { ChangeEvent, DragEvent as ReactDragEvent } from 'react';
import { Badge } from '../../components/ui/badge';
import { Avatar } from '../../components/ui/avatar';
import { Icon } from '../../components/ui/icon';
import { formatDue, issueTypeLabel, issueTypeStyle, isOverdue, pageLabel, PRIORITY_LABELS, statusLabel, userInitials, userName, WORKFLOW_STATUSES } from '../../lib/labels';
import { renderMarkdown } from '../../lib/markdown/render';
import { getCardBadges } from './card-badges';

interface CardProps {
  item: AdminFeedback;
  pending: boolean;
  onMove: (item: AdminFeedback, status: FeedbackStatus) => void;
  onArchive: (item: AdminFeedback) => void;
  onOpen: (item: AdminFeedback) => void;
}

export function KanbanCard({ item, pending, onMove, onArchive, onOpen }: CardProps): JSX.Element {
  return (
    <article
      className={`vifee-kanban-card vifee-kanban-card--${item.priority}${pending ? ' is-pending' : ''}`}
      draggable={!pending}
      onDragStart={(event: ReactDragEvent<HTMLElement>) => event.dataTransfer?.setData('text/vifee-feedback', item.uuid)}
    >
      {/* The card's primary action is this button, and the <article> around it
          is inert. An article carrying tabIndex plus a key handler is an
          interactive widget with no role: assistive technology announces
          "article" and never says the thing can be activated. A button cannot
          wrap the card either — rendered comment markdown may contain links, and
          ARIA strips the semantics of a button's descendants — so the button
          carries the name and is stretched over the card in CSS, with the
          status select, Archive and any markdown link raised above it so they
          keep their own hit area. Enter and Space now come from the button
          itself rather than a hand-rolled key handler. */}
      <button
        type="button"
        className="vifee-kanban-card__open"
        disabled={pending}
        aria-label={sprintf(__('Open feedback: %s', 'vifee-visual-feedback'), item.content)}
        onClick={() => onOpen(item)}
      />
      <div className="vifee-kanban-card__priority">
        <Badge kind="priority" value={item.priority}>{PRIORITY_LABELS[item.priority]}</Badge>
      </div>
      <div className="vifee-kanban-card__content">
        <div className="vifee-md" dangerouslySetInnerHTML={{ __html: renderMarkdown(item.content) }} />
        <span>{pageLabel(item.page.canonicalUrl)}</span>
      </div>
      <div className="vifee-kanban-card__meta">
        {item.issueType && (
          <Badge kind="issueType" value={item.issueType} style={issueTypeStyle(item.issueType)}>{issueTypeLabel(item.issueType)}</Badge>
        )}
        {item.assigneeId !== null && (
          <button type="button" className="vifee-kanban-card__assignee" title={userName(item.assigneeId)} onClick={() => onOpen(item)}>
            <Avatar name={userName(item.assigneeId)} initials={userInitials(item.assigneeId)} />
            <span className="screen-reader-text">{userName(item.assigneeId)}</span>
          </button>
        )}
        {item.dueDateUtc && item.dueDateLocalDay && (
          <span className={`vifee-kanban-card__due${isOverdue(item.dueDateUtc) ? ' is-overdue' : ''}`}>
            <Icon name="calendar" size={12} />
            <time dateTime={item.dueDateUtc}>{formatDue(item.dueDateLocalDay)}</time>
          </span>
        )}
        {getCardBadges(item).map((badge) => (
          <span key={badge.key} className="vifee-card-badge" title={badge.title}>{badge.label}</span>
        ))}
        {item.replyCount > 0 && (
          <span
            className="vifee-kanban-card__comments"
            aria-label={sprintf(_n('%d reply', '%d replies', item.replyCount, 'vifee-visual-feedback'), item.replyCount)}
          >
            <Icon name="message-circle" size={12} />
            {item.replyCount}
          </span>
        )}
      </div>
      <details
        className="vifee-kanban-card__menu"
        onDragStart={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }}
      >
        <summary aria-label={__('Feedback actions', 'vifee-visual-feedback')} title={__('Feedback actions', 'vifee-visual-feedback')}>
          <span aria-hidden="true">⋯</span>
        </summary>
        <div className="vifee-kanban-card__actions">
        <label>
          <span className="screen-reader-text">{__('Change feedback status', 'vifee-visual-feedback')}</span>
          {/* A wrapping <label> alone computes the accessible name from the
              label's full text plus the select's own current option, e.g.
              "Change feedback statusOpen" — the explicit aria-label avoids
              that pollution. */}
          <select
            aria-label={__('Change feedback status', 'vifee-visual-feedback')}
            disabled={pending}
            value={item.status}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onMove(item, (event.currentTarget as HTMLSelectElement).value as FeedbackStatus)
            }
          >
            {!WORKFLOW_STATUSES.some((option) => option.value === item.status) && (
              <option value={item.status}>{statusLabel(item.status)}</option>
            )}
            {WORKFLOW_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="vifee-kanban-card__action--danger"
          disabled={pending}
          onClick={() => onArchive(item)}
        >
          {__('Archive', 'vifee-visual-feedback')}
        </button>
        </div>
      </details>
    </article>
  );
}
