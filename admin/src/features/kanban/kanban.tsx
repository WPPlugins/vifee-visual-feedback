import { __ } from '@wordpress/i18n';
import type { AdminFeedback, FeedbackStatus } from '../../api/admin-gateway';
import { WORKFLOW_STATUSES, statusLabel } from '../../lib/labels';
import { KanbanColumn } from './column';
import './kanban.scss';

interface KanbanProps {
  items: AdminFeedback[];
  pendingUuid: string;
  onMove: (item: AdminFeedback, status: FeedbackStatus) => void;
  onArchive: (item: AdminFeedback) => void;
  onOpen: (item: AdminFeedback) => void;
}

export function Kanban({ items, pendingUuid, onMove, onArchive, onOpen }: KanbanProps): JSX.Element {
  const drop = (uuid: string, status: FeedbackStatus) => {
    const item = items.find((candidate) => candidate.uuid === uuid);
    if (item && item.status !== status) onMove(item, status);
  };
  const known = new Set([...WORKFLOW_STATUSES.map((s) => s.value), 'archived']);
  const extraKeys = [...new Set(items.map((i) => i.status).filter((s) => !known.has(s)))];
  const columns = [
    ...WORKFLOW_STATUSES.map((s) => ({ key: s.value, label: s.label })),
    ...extraKeys.map((k) => ({ key: k, label: statusLabel(k) })),
  ];
  return (
    <div
      className="vifee-kanban"
      data-vifee-tour="board.kanban"
      aria-label={__('Feedback kanban', 'vifee-visual-feedback')}
      style={{ '--vifee-kanban-columns': String(Math.max(1, columns.length)) } as Record<string, string>}
    >
      {columns.map((column) => (
        <KanbanColumn
          key={column.key}
          status={column.key}
          label={column.label}
          items={items.filter((item) => item.status === column.key)}
          pendingUuid={pendingUuid}
          onDropItem={drop}
          onMove={onMove}
          onArchive={onArchive}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}
