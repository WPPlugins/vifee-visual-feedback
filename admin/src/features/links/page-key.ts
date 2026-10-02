/**
 * Minimal JS port of the server-side page-key normalisation
 * (Vifee\Domain\PageIdentity::from_url()->key()): lowercase scheme/host,
 * collapsed duplicate path slashes, default path "/", query parameters
 * sorted by key (stable by position) with tracking pixels dropped, and the
 * scheme finally stripped so the key matches how feedback rows are stored.
 * The server re-normalises every key it receives the same way
 * (PageIdentity::key_from_input()); this port only validates the input
 * early and resolves a bare path against the current origin.
 */
const IGNORED_QUERY_KEYS = new Set(['gclid', 'fbclid', 'msclkid', 'vifee_token', 'vifee_feedback', '_wpnonce']);
const MAX_URL_LENGTH = 2048;

export function pageKeyFromInput(raw: string): string | null {
  const value = raw.trim();
  if (!value || value.length > MAX_URL_LENGTH) return null;
  let candidate = value;
  // A bare "/" is the homepage; "//host" is protocol-relative, not a path.
  if (/^\/(?!\/)/.test(candidate)) candidate = `${window.location.origin}${candidate}`;
  const match = /^([a-z]+):\/\/(\[[^\]]+\]|[^/?#:]+)(?::([0-9]+))?(\/[^?#]*)?(?:\?([^#]*))?(?:#.*)?$/i.exec(candidate);
  if (!match) return null;
  const [, schemeRaw, hostRaw, portRaw, pathRaw, queryRaw] = match;
  const scheme = schemeRaw.toLowerCase();
  if (scheme !== 'http' && scheme !== 'https') return null;
  const host = hostRaw.toLowerCase();
  const port = portRaw ? `:${Number.parseInt(portRaw, 10)}` : '';
  const path = (pathRaw ?? '/').replace(/\/+/g, '/');
  const query = normalizedQuery(queryRaw ?? '');
  return `${scheme}://${host}${port}${path}${query ? `?${query}` : ''}`.replace(/^https?:\/\//i, '');
}

function normalizedQuery(query: string): string {
  if (!query) return '';
  return query
    .split('&')
    .map((pair, position) => ({ pair, position, key: rawUrlDecode(pair.split('=')[0] ?? '') }))
    .filter((item) => !isIgnoredParameter(item.key))
    .sort((left, right) => compare(left.key, right.key) || left.position - right.position)
    .map((item) => item.pair)
    .join('&');
}

function rawUrlDecode(value: string): string {
  try { return decodeURIComponent(value); } catch { return value; }
}

function isIgnoredParameter(key: string): boolean {
  const lower = key.toLowerCase();
  return lower.startsWith('utm_') || IGNORED_QUERY_KEYS.has(lower);
}

function compare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}
