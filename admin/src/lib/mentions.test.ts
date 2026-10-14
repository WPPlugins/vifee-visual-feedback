import { describe, expect, it } from 'vitest';
import { insertMention, mentionAt } from './mentions';

describe('mentionAt', () => {
  it('finds the @word right before the caret', () => {
    expect(mentionAt('Hi @an', 6)).toEqual({ start: 3, query: 'an' });
    expect(mentionAt('@', 1)).toEqual({ start: 0, query: '' });
  });

  it('ignores an @ inside a word, after a space or before the caret', () => {
    expect(mentionAt('mail@an', 7)).toBeNull();
    expect(mentionAt('@an ', 4)).toBeNull();
    expect(mentionAt('@an and', 7)).toBeNull();
  });
});

describe('insertMention', () => {
  it('replaces the @word with the token and puts the caret after a space', () => {
    expect(insertMention('Hi @an!', 6, { start: 3, query: 'an' }, { id: '7', label: 'Ann' })).toEqual({ text: 'Hi @[Ann](mention:7) !', caret: 21 });
  });

  it('drops brackets and line breaks from the name', () => {
    expect(insertMention('@a', 2, { start: 0, query: 'a' }, { id: '7', label: 'A]n[n\n' }).text).toBe('@[Ann](mention:7) ');
  });
});
