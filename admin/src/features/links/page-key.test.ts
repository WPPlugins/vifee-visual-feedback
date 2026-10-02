import { describe, expect, it } from 'vitest';
import { pageKeyFromInput } from './page-key';

describe('pageKeyFromInput', () => {
  it('takes a bare slash as the homepage', () => {
    expect(pageKeyFromInput('/')).toBe(`${window.location.host}/`);
  });

  it('resolves a path against the current origin', () => {
    expect(pageKeyFromInput('/pricing')).toBe(`${window.location.host}/pricing`);
  });

  it('rejects a protocol-relative address', () => {
    expect(pageKeyFromInput('//example.com/pricing')).toBeNull();
  });
});
