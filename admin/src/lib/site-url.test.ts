import { afterEach, describe, expect, it } from 'vitest';
import { siteUrl } from './labels';

function config(value: Record<string, unknown>): void {
  (window as unknown as { vifeeAdminConfig: unknown }).vifeeAdminConfig = value;
}

afterEach(() => {
  delete (window as unknown as { vifeeAdminConfig?: unknown }).vifeeAdminConfig;
});

describe('siteUrl', () => {
  it('links pages of this site', () => {
    config({ homeUrl: 'https://jaws.test/', pageHosts: ['jaws.test'] });
    expect(siteUrl('http://jaws.test/pricing?vifee_feedback=1')).toBe('http://jaws.test/pricing?vifee_feedback=1');
  });

  it('refuses other hosts, including ones PHP would misread', () => {
    config({ homeUrl: 'https://jaws.test/', pageHosts: ['jaws.test'] });
    expect(siteUrl('https://attacker.invalid/wp-login.php')).toBeUndefined();
    expect(siteUrl(String.raw`https://attacker.invalid\@jaws.test/wp-login.php`)).toBeUndefined();
    expect(siteUrl('https://jaws.test@attacker.invalid/')).toBeUndefined();
    expect(siteUrl('javascript:alert(1)')).toBeUndefined();
  });

  it('accepts hosts an add-on allowed', () => {
    config({ homeUrl: 'https://jaws.test/', pageHosts: ['jaws.test', 'staging.jaws.test'] });
    expect(siteUrl('https://staging.jaws.test/')).toBe('https://staging.jaws.test/');
  });

  it('falls back to the home host', () => {
    config({ homeUrl: 'https://jaws.test/' });
    expect(siteUrl('https://jaws.test/a')).toBe('https://jaws.test/a');
    expect(siteUrl('https://other.test/a')).toBeUndefined();
  });
});
