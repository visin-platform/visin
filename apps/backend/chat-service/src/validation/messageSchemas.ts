import { z } from 'zod';
import { attachmentRefSchema, MAX_ATTACHMENTS } from './attachmentSchemas';
import { objectIdSchema as id } from '@visin/backend-core';

/** What a question to the analyst is about. Ids only: the names are looked up, as the asker, when it is sent. */
export const askedAboutSchema = z
  .object({
    projectId: id.optional(),
    trainingIds: z.array(id).max(20).default([]),
    paperId: id.optional()
  })
  .strict();

export const sendSchema = z
  .object({
    // Text may be left out when there are files.
    body: z.string().trim().max(8000).default(''),
    attachments: z.array(attachmentRefSchema).max(MAX_ATTACHMENTS).optional(),
    clientId: z.string().regex(/^[A-Za-z0-9_-]{8,100}$/),
    replyTo: id.optional(),
    assistantId: id.optional(),
    // Where the asker's chat panel is, so the analyst can change the page beside it. Never stored on the message.
    // Vivi checks its shape when it takes the question: chat only carries it.
    screen: z.record(z.string(), z.unknown()).optional(),
    // What the question is about, for a private chat with an assistant. Left out for a general question.
    context: askedAboutSchema.optional()
  })
  .strict()
  .refine((input) => input.body.length > 0 || (input.attachments?.length ?? 0) > 0, {
    message: 'A message needs text or a file',
    path: ['body']
  });

export const MAX_SEARCH_TERM = 100;
export const searchQuerySchema = z.object({
  q: z.string().trim().min(2, 'Type at least two characters').max(MAX_SEARCH_TERM),
  before: z.coerce.number().int().positive().optional()
});

export const historyQuerySchema = z.object({ before: z.coerce.number().int().positive().optional() });
/** A message under its conversation. The conversation's own id is checked where every conversation route checks it. */
export const messageParamsSchema = z.object({ id: z.string(), messageId: id });
/** How far the person has read; the conversation's own end is checked against it. */
export const readSchema = z.object({ seq: z.number().int().min(0) });
export const streamCursorSchema = z.coerce.number().int().min(0);

export const REACTION_EMOJIS = ['❤️', '😂', '👍', '😮', '😢', '🔥'] as const;
export const reactionSchema = z.object({ emoji: z.enum(REACTION_EMOJIS).nullable() }).strict();

export type SendInput = z.infer<typeof sendSchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type ReactionInput = z.infer<typeof reactionSchema>;
