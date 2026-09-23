export type Route = 'board' | 'links' | 'export' | 'settings';

const ROUTE_PATTERN = /^#\/(board|links|export|settings)$/;

/**
 * Hash is the only URL surface this router owns: the board app keeps its
 * filters and pagination in the search string (query-state), so navigation
 * must never touch `window.location.search`.
 */
export function routeFromHash(hash: string): Route {
  const match = ROUTE_PATTERN.exec(hash);
  return match ? (match[1] as Route) : 'board';
}

/** Whether the hash already carries a real route (vs. falling back to board). */
export function hasRoute(hash: string): boolean {
  return ROUTE_PATTERN.test(hash);
}

/**
 * Pre-shell deep links (`admin.php?page=vifee&section=…`) resolve to their
 * new hash route; anything else is not a legacy link at all.
 */
export function routeFromLegacySearch(search: string): Route | null {
  const section = new URLSearchParams(search).get('section');
  if (section === 'links') return 'links';
  if (section === 'feedback') return 'board';
  return null;
}

export function navigate(route: Route): void {
  window.location.hash = '#/' + route;
}

/**
 * Listens to browser-driven hash changes (back/forward, manual edits) as well
 * as the ones navigate() produces. Returns an unsubscribe function.
 */
export function subscribeToRoute(callback: (route: Route) => void): () => void {
  const listener = (): void => callback(routeFromHash(window.location.hash));
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}
