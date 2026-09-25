import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import './tour-driver.scss';
import type { Route } from '../../shell/router';
import { navigate } from '../../shell/router';
import { completeTour, fetchTourProgress, resetTourProgress } from './tour-gateway';
import { TOUR_STEPS } from './tour-steps';

let instance: ReturnType<typeof driver> | null = null;

/**
 * One driver.js instance for the whole admin panel, built lazily on first
 * use. onDestroyed fires however the tour ends — finishing the last step,
 * the close button, or Escape — so every dismissal path marks it seen.
 */
function tourInstance(): ReturnType<typeof driver> {
  if (!instance) {
    instance = driver({
      showProgress: true,
      popoverClass: 'vifee-tour-popover',
      // The board's own data loads asynchronously (skeleton first), and
      // step 3's Next click navigates to a different screen entirely — both
      // mean a step's target frequently doesn't exist yet when driver.js
      // tries to highlight it. waitForElement polls via MutationObserver
      // until it appears instead of silently failing.
      waitForElement: 3000,
      steps: TOUR_STEPS,
      onDestroyed: () => {
        completeTour().catch(() => {});
      },
    });
  }
  return instance;
}

export function startTour(): void {
  tourInstance().drive();
}

export interface UseTourAutoStartResult {
  reset(): void;
}

/**
 * Starts the tour once per shell mount for an admin who hasn't finished it
 * yet, but only once they're on the board — the first four steps live
 * there. A failed progress probe stays quiet; the tour is optional chrome.
 */
export function useTourAutoStart(route: Route, enabled = true): UseTourAutoStartResult {
  const { useEffect, useRef } = window.wp.element;
  const started = useRef(false);

  useEffect(() => {
    if (!enabled || started.current || route !== 'board') return;
    fetchTourProgress()
      .then((view) => {
        if (!started.current && !view.completed) {
          started.current = true;
          startTour();
        }
      })
      .catch(() => {});
  }, [route]);

  const reset = (): void => {
    resetTourProgress().catch(() => {});
    started.current = true;
    navigate('board');
    startTour();
  };

  return { reset };
}
