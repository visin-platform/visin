import { objectIdSchema as id, z } from '@visin/backend-core';

export const createSchema = z
  .object({
    kind: z.enum(['assistant', 'direct', 'room', 'group', 'project']),
    title: z.string().trim().min(1).max(120),
    handles: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
    userIds: z.array(id).max(20).default([]),
    assistantId: id.optional(),
    groupId: id.optional(),
    projectId: id.optional(),
    /** a research paper to analyse in a private chat */
    paperId: id.optional(),
    trainingIds: z.array(id).max(20).default([])
  })
  .strict();

/** `?hidden=1` lists the conversations this person has put away, and only those. */
export const listQuerySchema = z
  .object({
    hidden: z
      .enum(['1', 'true'])
      .optional()
      .transform((value) => value !== undefined)
  })
  .strict();

export const membershipSchema = z.object({ action: z.enum(['accept', 'decline', 'leave', 'block']) });
export const inviteSchema = z.object({ handle: z.string().trim().min(1).max(80) });
export const removeParticipantSchema = z.object({ userId: z.string().min(1).max(80) });
export const groupParamsSchema = z.object({ groupId: id });

export type MembershipAction = z.infer<typeof membershipSchema>['action'];
export type ListConversationsQuery = z.infer<typeof listQuerySchema>;
export type CreateConversationInput = z.infer<typeof createSchema>;
