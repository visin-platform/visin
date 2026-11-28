import { z } from 'zod';
import { benchmarkSchema } from './results';
import { epochSchema } from './trainings';

/** One training's slice of a comparison. */
export const comparisonEntrySchema = z
  .object({
    training: z
      .object({
        _id: z.string(),
        name: z.string(),
        status: z.string().optional(),
        description: z.string().optional()
      })
      .loose(),
    metrics: z
      .object({
        totalEpochs: z.number().catch(0),
        totalTime: z.number().catch(0),
        avgEpochTime: z.number().catch(0),
        cost: z.object({ totalHours: z.number(), totalCost: z.number() }).loose().optional()
      })
      .loose(),
    lastEpoch: z
      .object({
        epoch: z.number(),
        results: z.record(z.string(), z.unknown()).catch({})
      })
      .loose()
      .nullable()
      .optional(),
    /**
     * Every epoch of the run, which this endpoint has always sent and this
     * client used to drop on the floor.
     *
     * None of it is rendered — a 200-epoch series per run is the single most
     * expensive thing this server could hand back. It is parsed so the tool can
     * say where each metric peaked, which is what makes a comparison answerable:
     * `lastEpoch` alone reports a run at whatever it happened to end on.
     */
    epochs: z.array(epochSchema).catch([]),
    testResultsCount: z.number().catch(0),
    benchmarks: z.array(benchmarkSchema).catch([])
  })
  .loose();

export const comparisonResponseSchema = z
  .object({
    comparison: z.array(comparisonEntrySchema),
    summary: z
      .object({
        totalTrainings: z.number().optional(),
        trainingsWithEpochs: z.number().optional(),
        trainingsWithTestResults: z.number().optional(),
        trainingsWithBenchmarks: z.number().optional()
      })
      .loose()
      .optional()
  })
  .loose();

export type ComparisonEntry = z.infer<typeof comparisonEntrySchema>;
