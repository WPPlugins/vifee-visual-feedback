const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusableIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => (el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden') || el === document.activeElement
  );
}

/**
 * Traps Tab focus inside the element this returns a ref-callback for, and
 * restores focus to whatever was focused before it mounted (the kanban card
 * or list row that opened it) once it unmounts. Escape-to-close is left to
 * the caller (DetailDrawer already has its own document-level listener) so
 * this hook only owns focus, not the close action.
 */
export function useFocusTrap<T extends HTMLElement>(): (node: T | null) => void {
  const { useCallback, useEffect, useRef, useState } = window.wp.element;
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [node, setNode] = useState<T | null>(null);
  const ref = useCallback((el: T | null) => setNode(el), []);

  useEffect(() => {
    if (!node) return undefined;
    previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = focusableIn(node);
    (focusable[0] ?? node).focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusableIn(node);
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    node.addEventListener('keydown', handleKeyDown);

    return () => {
      node.removeEventListener('keydown', handleKeyDown);
      const target = previouslyFocused.current;
      if (target?.isConnected) target.focus();
    };
  }, [node]);

  return ref;
}
