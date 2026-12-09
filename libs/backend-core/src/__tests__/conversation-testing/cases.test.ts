import { describe, expect, it } from 'vitest';
import { CALLER, CONVERSATION_ACCESS_CASES, HISTORY_CASES, QUOTE_REDACTION_CASES } from '../../conversation-testing';

describe('conversation access cases', () => {
  it('names each case once, so a failure says which', () => {
    for (const cases of [CONVERSATION_ACCESS_CASES, HISTORY_CASES, QUOTE_REDACTION_CASES]) {
      expect(new Set(cases.map((c) => c.name)).size).toBe(cases.length);
    }
  });

  it('covers both answers, with the membership it depends on', () => {
    expect(CONVERSATION_ACCESS_CASES.some((c) => c.refused)).toBe(true);
    expect(
      CONVERSATION_ACCESS_CASES.some((c) => !c.refused && c.conversation.participants.some((p) => p.userId === CALLER))
    ).toBe(true);
  });
});
