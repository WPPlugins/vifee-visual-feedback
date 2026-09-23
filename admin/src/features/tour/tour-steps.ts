import type { DriveStep } from 'driver.js';
import { navigate } from '../../shell/router';

/**
 * Six-step guided walkthrough across two screens. Steps 0-3 live on the
 * board (the default landing screen); step 3's Next click also navigates to
 * Review Links so steps 4-5 have something to point at. Export and Settings
 * have no steps — nothing in this tour points there.
 */
export const TOUR_STEPS: DriveStep[] = [
  {
    element: '[data-vifee-tour="nav.feedback"]',
    popover: {
      title: 'Feedback',
      description: 'This is where all the feedback from your site lands.',
      side: 'bottom',
      align: 'start',
    },
  },
  {
    element: '[data-vifee-tour="board.kanban"]',
    popover: {
      title: 'Triage on the board',
      description: 'Manage feedback directly on the kanban board, or switch to the list view.',
      side: 'top',
      align: 'start',
      onNextClick: (_element, _step, opts) => {
        // The filters panel is collapsed by default; the next step highlights
        // the expanded panel itself, not just the toggle button, so it needs
        // to be open before that step measures it. A raw click() on the real
        // toggle still goes through React's event system, but the resulting
        // re-render lands a tick later — rAF gives it that tick before
        // driver.js reads the panel's now-visible bounding box.
        const toggle = document.querySelector('[data-vifee-tour="board.filters"]');
        if (toggle instanceof HTMLElement && toggle.getAttribute('aria-expanded') !== 'true') {
          toggle.click();
        }
        window.requestAnimationFrame(() => opts.driver.moveNext());
      },
    },
  },
  {
    element: '#vifee-feedback-filters',
    popover: {
      title: 'Filter feedback',
      description: 'Filter feedback by status, priority, assignee or due date.',
      side: 'bottom',
      align: 'start',
    },
  },
  {
    element: '[data-vifee-tour="nav.links"]',
    popover: {
      title: 'Review links',
      description: 'Manage who can access your site to leave feedback.',
      side: 'bottom',
      align: 'start',
      onNextClick: (_element, _step, opts) => {
        navigate('links');
        opts.driver.moveNext();
      },
    },
  },
  {
    element: '[data-vifee-tour="links.create-form"]',
    popover: {
      title: 'Create a review link',
      description: 'Generate a new review link for a client or tester.',
      side: 'right',
      align: 'start',
    },
  },
  {
    element: '[data-vifee-tour="links.list"]',
    popover: {
      title: 'Manage your links',
      description: 'Review the links you have generated, or revoke access.',
      side: 'top',
      align: 'start',
    },
  },
];
