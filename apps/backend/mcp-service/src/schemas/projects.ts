import { z } from 'zod';

export const projectSchema = z
  .object({
    _id: z.string(),
    name: z.string(),
    slug: z.string().optional(),
    description: z.string().optional(),
    analystNotes: z.string().optional(),
    visibility: z.enum(['private', 'public']).catch('private'),
    owner: z.object({ kind: z.enum(['user', 'group']), id: z.string(), name: z.string().optional() }).optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional()
  })
  .loose();

/** `/projects` answers with a bare array, not a named collection. */
export const projectsResponseSchema = z.array(projectSchema);

export const dashboardStatsSchema = z
  .object({
    trainingStats: z
      .object({
        totalTrainings: z.number().catch(0),
        totalTime: z.number().catch(0),
        totalEpochs: z.number().catch(0),
        avgEpochTime: z.number().catch(0),
        totalCpuCost: z.number().catch(0),
        totalGpuCost: z.number().catch(0),
        totalCost: z.number().catch(0)
      })
      .loose(),
    testResultsCount: z.number().catch(0),
    visualizationsCount: z.number().catch(0),
    benchmarksCount: z.number().catch(0)
  })
  .loose();

export type Project = z.infer<typeof projectSchema>;
export type DashboardStats = z.infer<typeof dashboardStatsSchema>;
