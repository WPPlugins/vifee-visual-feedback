import type { ReactNode } from 'react';
import { Icon } from './icon';
import type { IconName } from './icon';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastApi {
  notify(message: string, tone?: ToastTone): void;
}

const AUTO_DISMISS_MS = 4000;
const MAX_VISIBLE = 3;

/** Per-tone glyph in the toast's leading icon slot. */
const TONE_ICONS: Record<ToastTone, IconName> = { success: 'check', error: 'warning', info: 'info' };

// Destructured at module scope: wp.element (the script dependency shipping
// React) is guaranteed to exist before this bundle executes, and the context
// must be created exactly once per page.
const { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } = window.wp.element;

interface ToastEntry {
  id: number;
  message: string;
  tone: ToastTone;
}

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Bottom-right toast stack. The whole stack is one polite live region; every
 * toast self-dismisses after 4 s and its timer is cleared as soon as the
 * entry leaves the list (timeout or unmount), so no stale timer can touch
 * state after the provider goes away.
 */
export function ToastProvider({ children }: { children: ReactNode }): JSX.Element {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextId = useRef(1);
  const timers = useRef<Map<number, number>>(new Map());

  useEffect(
    () => () => {
      timers.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
      timers.current.clear();
    },
    [],
  );

  const dismiss = useCallback((id: number) => {
    const timeoutId = timers.current.get(id);
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      const id = nextId.current++;
      setToasts((current) => [...current, { id, message, tone }].slice(-MAX_VISIBLE));
      timers.current.set(id, window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS));
    },
    [dismiss],
  );

  const api = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="vifee-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`vifee-toast vifee-toast--${toast.tone}`}>
            <Icon name={TONE_ICONS[toast.tone]} size={14} />
            <span className="vifee-toast__message">{toast.message}</span>
            <button
              type="button"
              className="vifee-toast__dismiss"
              aria-label="Dismiss notification"
              onClick={() => dismiss(toast.id)}
            >
              <Icon name="close" size={12} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('[vifee] useToast() must be used inside <ToastProvider>.');
  return api;
}
