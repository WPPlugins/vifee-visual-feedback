import { describe, expect, it } from 'vitest';
import { choiceOf, isLockedOwner } from './administrators';

const row = (id: number, level: 'owner' | 'client' | 'team', own = false) => ({ id, name: `A${id}`, email: `a${id}@x.test`, level, own });

describe('administrator choices', () => {
  it('shows an inherited level as the default', () => {
    expect(choiceOf(row(1, 'owner'))).toBe('owner');
    expect(choiceOf(row(2, 'client'))).toBe('default');
    expect(choiceOf(row(3, 'team', true))).toBe('team');
  });

  it('locks the only owner left', () => {
    const choices = { 1: 'owner', 2: 'default' } as const;
    expect(isLockedOwner(1, choices)).toBe(true);
    expect(isLockedOwner(2, choices)).toBe(false);
    expect(isLockedOwner(1, { 1: 'owner', 2: 'owner' })).toBe(false);
  });
});
