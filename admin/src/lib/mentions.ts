export interface MentionCandidate {
  id: string;
  label: string;
}

/** Registered by PRO; the board has no people to suggest without it. */
export type MentionProvider = (query: string, context: { feedbackUuid: string }) => Promise<MentionCandidate[]>;

export interface MentionAt {
  start: number;
  query: string;
}

const TRIGGER = /(?:^|\s)@([^\s@]{0,30})$/;

/** The `@word` right before the caret, same rule as the widget's composer. */
export function mentionAt(text: string, caret: number): MentionAt | null {
  const match = TRIGGER.exec(text.slice(0, caret));
  return match ? { start: caret - match[1].length - 1, query: match[1] } : null;
}

/** The reply field is Markdown, so the token goes in as text: `@[Label](mention:ID)`. */
export function insertMention(text: string, caret: number, at: MentionAt, person: MentionCandidate): { text: string; caret: number } {
  // Brackets or a line break in the name would break the token.
  const token = `@[${person.label.replace(/[[\]\r\n]/g, '')}](mention:${person.id}) `;
  return { text: text.slice(0, at.start) + token + text.slice(caret), caret: at.start + token.length };
}
