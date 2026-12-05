import type { ReactNode } from 'react';
import { Icon } from './icon';
import type { IconName } from './icon';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  children?: ReactNode;
}

/**
 * Empty-collection placeholder: optional decorative icon, bold title and an
 * optional body slot for supporting copy or a call to action.
 */
export function EmptyState({ icon, title, children }: EmptyStateProps): JSX.Element {
  return (
    <div className="vifee-empty-state">
      {icon ? (
        <span className="vifee-empty-state__icon" aria-hidden="true">
          <Icon name={icon} size={24} />
        </span>
      ) : null}
      <strong className="vifee-empty-state__title">{title}</strong>
      {children ? <div className="vifee-empty-state__body">{children}</div> : null}
    </div>
  );
}
