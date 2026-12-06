import { z } from 'zod';
import { objectIdSchema as id } from '@visin/backend-core';

export const assistantInput = z
  .object({
    name: z.string().trim().min(1).max(60),
    personality: z.string().trim().max(1500).default(''),
    paused: z.boolean().default(false),
    /** Make this the analyst new private analyses start with (true), or stop being so (false). Absent leaves it as it is. */
    default: z.boolean().optional()
  })
  .strict();

export const sharedAssistantSchema = z
  .object({
    action: z.enum(['add', 'remove', 'consent', 'switch', 'lock', 'addition-policy']),
    assistantId: id.optional(),
    whoCanAdd: z.enum(['everyone', 'admins']).optional(),
    enabled: z.boolean().optional()
  })
  .strict();

/** A bot's public page. */
export const profileInput = z
  .object({
    handle: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){1,28}[a-z0-9]$/),
    bio: z.string().trim().max(280).default(''),
    public: z.boolean()
  })
  .strict();

export const platformProfileInput = profileInput.extend({ name: z.string().trim().min(1).max(60) });

export type AssistantInput = z.infer<typeof assistantInput>;
export type SharedAssistantInput = z.infer<typeof sharedAssistantSchema>;
export type ProfileInput = z.infer<typeof profileInput>;
export type PlatformProfileInput = z.infer<typeof platformProfileInput>;
