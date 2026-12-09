import { z } from '@visin/backend-core';

export const projectSearchQuerySchema = z.object({ q: z.string().trim().max(100).default('') });

export const guestQuestionSchema = z
  .object({
    question: z.string().trim().min(1).max(2000),
    // The project on the visitor's page, or the one they asked about; without one, public projects are searched.
    projectId: z
      .string()
      .regex(/^[a-z0-9][a-z0-9-]{0,119}$/i)
      .optional(),
    // The run on the visitor's page: answered from only when it belongs to that public project.
    trainingId: z
      .string()
      .regex(/^[a-f\d]{24}$/i)
      .optional(),
    idempotencyKey: z.string().min(16).max(100),
    challengeToken: z.string().max(2048).optional()
  })
  .strict();

export type GuestQuestionInput = z.infer<typeof guestQuestionSchema>;
