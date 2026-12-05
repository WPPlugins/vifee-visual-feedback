import { __ } from '@wordpress/i18n';
import { Avatar } from '../components/ui/avatar';
import { EmptyState } from '../components/ui/empty-state';
import { ToastProvider } from '../components/ui/toast';
import { useTourAutoStart } from '../features/tour/use-tour';
import { allowedRoutes } from '../lib/access';
import type { Route } from './router';
import { hasRoute, navigate, routeFromHash, routeFromLegacySearch, subscribeToRoute } from './router';
import './shell.scss';

const NAV_ITEMS: Array<{ route: Route; label: string; tourTarget?: string }> = [
  { route: 'board', label: __('Feedback', 'vifee-visual-feedback'), tourTarget: 'nav.feedback' },
  { route: 'links', label: __('Review links', 'vifee-visual-feedback'), tourTarget: 'nav.links' },
  { route: 'export', label: __('Export', 'vifee-visual-feedback') },
  { route: 'settings', label: __('Settings', 'vifee-visual-feedback') },
];

function initialRoute(): Route {
  // A valid hash must resolve through routeFromHash(): casting the raw hash
  // ("#/settings") as a Route would miss the views map on first paint and
  // strand deep links on the "Coming soon" placeholder.
  if (hasRoute(window.location.hash)) {
    return routeFromHash(window.location.hash);
  }
  return routeFromLegacySearch(window.location.search) ?? 'board';
}

/** Hooks the shell hands to routed views; Settings resets the tour through it. */
export interface ShellApi {
  resetTours(): void;
  /** Live region in the masthead row; the board projects its count pill here. */
  countSlot: HTMLElement | null;
}

interface AppShellProps {
  views: Partial<Record<Route, (shell: ShellApi) => JSX.Element>>;
}

/**
 * Compact app header with logo, section tabs and current user
 * above the routed content column on EVERY screen. The count slot is an empty
 * polite live region; the board projects its live pill into it through a
 * portal, so the data stays owned by the board and other screens simply show
 * an empty slot. The hash is the single navigation surface — search params
 * stay owned by query-state inside each view. Routes without a registered
 * view render a "coming soon" placeholder until their task ships.
 * useTourAutoStart kicks off the driver.js guided tour once per shell mount
 * for an admin who hasn't finished it — driver.js renders its own overlay
 * straight into <body>, so there is nothing to render for it here.
 */
export function AppShell({ views }: AppShellProps): JSX.Element {
  const { useEffect, useState } = window.wp.element;
  const [route, setRoute] = useState<Route>(initialRoute());
  const [countSlot, setCountSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    // Legacy deep links (?section=…) normalize into the hash dialect once so
    // reloads and shared URLs keep working; nothing else ever touches search.
    if (!hasRoute(window.location.hash)) navigate(route);
    return subscribeToRoute(setRoute);
    // Normalization intentionally runs once on mount with the initial route.
  }, []);
  const allowed = allowedRoutes();
  const current: Route = allowed.includes(route) ? route : 'board';
  const tour = useTourAutoStart(current, allowed.includes('settings'));
  const shell: ShellApi = { resetTours: tour.reset, countSlot };
  const user = window.vifeeAdminConfig.currentUser;
  const { logoUrl, brandName = 'Vifee' } = window.vifeeAdminConfig;
  const View = views[current];
  return (
    <div className="vifee-shell">
      <header className="vifee-shell__top">
        <div className="vifee-shell__masthead">
          {logoUrl ? (
            <img className="vifee-shell__logo" src={logoUrl} alt={brandName} />
          ) : (
            <span className="vifee-shell__brand">{brandName}</span>
          )}
        </div>
        <div className="vifee-shell__bar">
          <nav className="vifee-shell__nav" aria-label={__('Vifee sections', 'vifee-visual-feedback')}>
            {NAV_ITEMS.filter((item) => allowed.includes(item.route)).map((item) => (
              <button
                key={item.route}
                type="button"
                data-vifee-tour={item.tourTarget}
                aria-current={current === item.route ? 'page' : undefined}
                onClick={() => navigate(item.route)}
              >
                {item.label}
              </button>
            ))}
            {(window.vifeeAdminConfig.navItems ?? []).map((item) => (
              <a key={item.url} href={item.url}>
                {item.label}
              </a>
            ))}
          </nav>
          {/* Anchored with margin-left: auto (not .vifee-shell__user, which
          used to carry it) so a width change here — e.g. the item count
          changing digit count — never shifts the nav buttons, only this
          pill and the user block riding along after it. */}
          <span className="vifee-shell__count-slot" aria-live="polite" ref={setCountSlot} />
          <div className="vifee-shell__user">
            <Avatar name={user?.name ?? ''} initials={user?.initials ?? '?'} />
            <span className="vifee-shell__user-name">
              {user?.name}
              {user?.role ? ` · ${user.role}` : ''}
            </span>
          </div>
        </div>
      </header>
      <div className="vifee-shell__content">
        {/* Views call useToast(); the provider wraps only the routed column so
        every screen (and the toast stack) stays inside the content area. */}
        <ToastProvider>
          {View ? <View {...shell} /> : <EmptyState title={__('Coming soon', 'vifee-visual-feedback')} />}
        </ToastProvider>
      </div>
    </div>
  );
}
