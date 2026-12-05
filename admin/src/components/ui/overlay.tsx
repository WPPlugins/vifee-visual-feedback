import type { ReactNode } from 'react';
import { useFocusTrap } from '../../lib/use-focus-trap';
import { Icon } from './icon';

interface OverlayProps {
  variant: 'modal' | 'drawer';
  title: string;
  onClose(): void;
  children: ReactNode;
  footer?: ReactNode;
}

interface OverlayContentProps {
  title: string;
  onClose(): void;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Shared overlay primitive behind Modal and Drawer. The focus trap (and the
 * focus-return on unmount) is owned by useFocusTrap; Escape-to-close and the
 * backdrop click live here on a document-level listener that is only attached
 * while the overlay is mounted.
 */
function Overlay({ variant, title, onClose, children, footer }: OverlayProps): JSX.Element {
  const { useEffect } = window.wp.element;
  const trapRef = useFocusTrap<HTMLDivElement>();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className={`vifee-overlay vifee-overlay--${variant}`}>
      <div className="vifee-overlay__backdrop" role="presentation" onClick={onClose} />
      <div className="vifee-overlay__panel" role="dialog" aria-modal="true" aria-label={title} ref={trapRef}>
        <header className="vifee-overlay__header">
          <h2 className="vifee-overlay__title">{title}</h2>
          <button type="button" className="vifee-overlay__close" onClick={onClose} aria-label="Close">
            <Icon name="close" size={14} />
          </button>
        </header>
        <div className="vifee-overlay__body">{children}</div>
        {footer ? <footer className="vifee-overlay__footer">{footer}</footer> : null}
      </div>
    </div>
  );
}

export function Modal({ title, onClose, children, footer }: OverlayContentProps): JSX.Element {
  return (
    <Overlay variant="modal" title={title} onClose={onClose} footer={footer}>
      {children}
    </Overlay>
  );
}

export function Drawer({ title, onClose, children, footer }: OverlayContentProps): JSX.Element {
  return (
    <Overlay variant="drawer" title={title} onClose={onClose} footer={footer}>
      {children}
    </Overlay>
  );
}
