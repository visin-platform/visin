import type { Caller } from '@visin/backend-core';
import * as errors from '@visin/backend-core';
import {
  CALLER,
  CONVERSATION_ACCESS_CASES,
  HISTORY_CASES,
  LIVE_CONVERSATION_FILTER,
  QUOTE_REDACTION_CASES
} from '@visin/backend-core/conversation-testing';
import { vi } from 'vitest';
import { Conversation, type ChatConversation } from '../../models/ChatConversation';
import { Message } from '../../models/ChatMessage';
import { accessCache, authorize, checkAccess, historyFilter, type Project } from '../../services/access';
import { redactQuotes } from '../../services/quotes';

/** The cases chat-service and assistant-service share: each runs them against its own copy of the rule. */
const caller: Caller = { id: CALLER, forwardHeaders: {} };
afterEach(() => vi.restoreAllMocks());

it.each(CONVERSATION_ACCESS_CASES)('$name', async ({ conversation, groups, projectOwner, write, refused }) => {
  // Everything the rule asks other services is already known, so nothing leaves the process.
  const cache = accessCache(groups ?? []);
  if (projectOwner) {
    cache.projects.set(conversation.projectId!, Promise.resolve({ owner: projectOwner } as Project));
  }
  const asked = checkAccess(caller, conversation as unknown as ChatConversation, write ?? false, cache);
  if (!refused) return void (await expect(asked).resolves.toBe(conversation));
  await expect(asked).rejects.toBeInstanceOf(errors[refused.error]);
  await expect(asked).rejects.toThrow(refused.message);
});

it.each(HISTORY_CASES)('history of $name', ({ conversation, filter }) => {
  expect(historyFilter(conversation as unknown as ChatConversation, CALLER)).toEqual(filter);
});

it('looks only among conversations that still exist', async () => {
  const find = vi.spyOn(Conversation, 'findOne').mockResolvedValue(null as never);
  await expect(authorize(caller, 'c1')).rejects.toThrow('Conversation not found');
  expect(find).toHaveBeenCalledWith({ _id: 'c1', ...LIVE_CONVERSATION_FILTER });
});

it.each(QUOTE_REDACTION_CASES)('a quote $name', async ({ quotes, unsent, expected }) => {
  const lean = async () => unsent.map((_id) => ({ _id }));
  vi.spyOn(Message, 'find').mockReturnValue({ select: () => ({ lean }) } as never);
  const rows = quotes.map((quote) => ({ conversationId: 'c1', quote: quote ? { ...quote } : null }));
  await redactQuotes(rows);
  expect(rows.map((row) => row.quote)).toEqual(expected);
});
