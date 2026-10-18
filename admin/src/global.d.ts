// JSX intrinsic elements are typed by @types/react (see tsconfig "types"):
// the previous hand-declared `{ [elementName: string]: Record<string, unknown> }`
// index signature silently disabled ALL tag/prop checking.
declare module '*.scss';
declare module '*.css';
// Minimal Vite env surface consumed by src code (Icon's dev-time warning);
// vite/client types are intentionally not pulled into this project.
interface ImportMeta {
  readonly env: { readonly DEV: boolean };
}
type VifeeElement = {
  createElement: (...args: unknown[]) => unknown;
  Fragment: unknown;
  render: (node: unknown, container: Element) => void;
  useEffect: (effect: () => void | (() => void), dependencies: unknown[]) => void;
  useMemo: <T>(factory: () => T, dependencies: unknown[]) => T;
  useState: <T>(initial: T) => [T, (value: T | ((current: T) => T)) => void];
  useRef: <T>(initial: T) => { current: T };
  useCallback: <T extends (...args: never[]) => unknown>(callback: T, dependencies: unknown[]) => T;
  createContext: <T>(defaultValue: T) => VifeeContext<T>;
  useContext: <T>(context: VifeeContext<T>) => T;
  cloneElement: (element: unknown, props: Record<string, unknown>) => unknown;
  createPortal: (node: unknown, container: Element) => unknown;
};
// Structural stand-in for React's Context object exposed through wp.element.
type VifeeContext<T> = {
  Provider: (props: { value: T; children?: unknown }) => JSX.Element;
};
declare const wp: Window['wp'];
interface Window {
  wp: {
    element: VifeeElement;
    apiFetch: <T>(options: { path?: string; url?: string; method?: string; signal?: AbortSignal; headers?: Record<string, string>; data?: unknown; parse?: boolean }) => Promise<T>;
    hooks: {
      applyFilters: (hookName: string, value: unknown, ...args: unknown[]) => unknown;
    };
  };
  vifeeAdminConfig: {
    apiPath: string;
    /** home_url('/'): the review link form's "Homepage" shortcut. */
    homeUrl?: string;
    /** Hosts feedback may be left on (`vifee_allowed_page_hosts`); only these get page links. */
    pageHosts?: string[];
    logoUrl: string | null;
    brandName?: string;
    users: Array<{ id: number; name: string; initials: string }>;
    currentUser?: { id: number; name: string; initials: string; role?: string };
    pluginVersion?: string;
    /** Workflow keys for the export filters (AdminPage inline config). */
    schemas?: {
      statuses: Array<{ key: string; label: string; color: string; isDefault: boolean }>;
      priorities: string[];
      issueTypes: Array<{ key: string; label: string; color: string }>;
    };
    /** Add-on pages (e.g. PRO's licence/workflow/Slack screens) contributed via the `vifee_admin_nav_items` PHP filter. */
    navItems?: Array<{ url: string; label: string }>;
    /** What the current user may open: AdminPage::access(). */
    access?: { level: 'admin' | 'manager' | 'team' | 'client'; routes: Array<'board' | 'links' | 'export' | 'settings'> };
  };
}
