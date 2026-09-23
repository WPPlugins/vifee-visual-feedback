import { __ } from '@wordpress/i18n';
import type { DragEvent as ReactDragEvent } from 'react';
import type { AdminFeedback, FeedbackStatus } from '../../api/admin-gateway';
import { statusChipStyle } from '../../lib/labels';
import { KanbanCard } from './card';

interface ColumnProps {
  status: FeedbackStatus;
  label: string;
  items: AdminFeedback[];
  pendingUuid: string;
  onDropItem: (uuid: string, status: FeedbackStatus) => void;
  onMove: (item: AdminFeedback, status: FeedbackStatus) => void;
  onArchive: (item: AdminFeedback) => void;
  onOpen: (item: AdminFeedback) => void;
}

export function KanbanColumn(props: ColumnProps): JSX.Element {
  const { useState } = window.wp.element;
  // Counter (not boolean) so entering/leaving child cards doesn't flicker.
  const [dragDepth, setDragDepth] = useState(0);
  const isTarget = dragDepth > 0;
  return (
    <section
      className={`vifee-kanban-column${isTarget ? ' is-drop-target' : ''}`}
      style={statusChipStyle(props.status) as Record<string, string>}
      aria-labelledby={`vifee-column-${props.status}`}
      onDragOver={(event: ReactDragEvent<HTMLElement>) => event.preventDefault()}
      onDragEnter={(event: ReactDragEvent<HTMLElement>) => {
        event.preventDefault();
        setDragDepth((depth) => depth + 1);
      }}
      onDragLeave={() => setDragDepth((depth) => Math.max(0, depth - 1))}
      onDrop={(event: ReactDragEvent<HTMLElement>) => {
        event.preventDefault();
        setDragDepth(0);
        const uuid = event.dataTransfer?.getData('text/vifee-feedback');
        if (uuid) props.onDropItem(uuid, props.status);
      }}
    >
      <header><h2 id={`vifee-column-${props.status}`}>{props.label}</h2><span>{props.items.length}</span></header>
      <div className="vifee-kanban-column__items">
        {props.items.map((item) => <KanbanCard key={item.uuid} item={item} pending={props.pendingUuid === item.uuid} onMove={props.onMove} onArchive={props.onArchive} onOpen={props.onOpen} />)}
        {!props.items.length && <p className="vifee-kanban-column__empty">{__('Drop feedback here', 'vifee-visual-feedback')}</p>}
      </div>
    </section>
  );
}
