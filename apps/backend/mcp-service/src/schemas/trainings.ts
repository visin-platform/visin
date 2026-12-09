import { z } from 'zod';
import { pagination } from './common';

/**
 * The per-training rollup `/trainings` attaches when it can.
 *
 * Absent on a run with no epochs, so every field is optional rather than
 * defaulted — "no epochs yet" and "zero seconds of training" are different
 * things to say to someone asking how a run is going.
 */
const trainingMetricsSchema = z
  .object({
    totalTime: z.number().optional(),
    epochCount: z.number().optional(),
    maxEpoch: z.number().optional(),
    lastEpochTimestamp: z.string().nullable().optional(),
    totalCost: z.number().optional()
  })
  .loose();

export const trainingSchema = z
  .object({
    _id: z.string(),
    uuid: z.string().optional(),
    name: z.string(),
    description: z.string().optional(),
    status: z.string().catch('unknown'),
    projectId: z.string().optional(),
    datasetId: z.string().optional(),
    configId: z.string().optional(),
    tags: z.array(z.string()).catch([]),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
    metrics: trainingMetricsSchema.optional()
  })
  .loose();

export const trainingsResponseSchema = z
  .object({
    trainings: z.array(trainingSchema),
    pagination: pagination.optional()
  })
  .loose();

/**
 * One epoch.
 *
 * `results` is an open record because it genuinely is: what a run records per
 * epoch depends on the model and the config, so the tools render whatever keys
 * are there rather than naming metrics this service cannot know about.
 */
export const epochSchema = z
  .object({
    epoch: z.number(),
    epoch_uuid: z.string().optional(),
    results: z.record(z.string(), z.unknown()).catch({}),
    epoch_time: z.number().optional(),
    learning_rate: z.number().optional(),
    timestamp: z.string().optional()
  })
  .loose();

/**
 * `GET /trainings/{id}/summary`: how a run did, in one call. Each result carries its best
 * epoch beside its last, in the direction the project set (`directionFrom: 'taxonomy'`) or
 * guessed from the result's name (`'default'`), so a caller can say which it is relying on.
 */
const hubRunModelSchema = z.object({ repo: z.string(), revision: z.string(), space: z.string().optional() }).loose();
const storedRunModelSchema = z
  .object({
    _id: z.string().optional(),
    provider: z.literal('visin'),
    format: z.string(),
    filename: z.string().optional(),
    size: z.number().optional(),
    status: z.string().optional(),
    epoch: z.number().optional(),
    license: z.object({ id: z.string(), name: z.string().optional() }).loose().optional(),
    /** what the weights record about themselves; only `train_classes` is read, to name a mask's classes */
    modelInfo: z.record(z.string(), z.unknown()).optional()
  })
  .loose();
const runModelSchema = z.union([hubRunModelSchema, storedRunModelSchema]);
export type RunModel = z.infer<typeof runModelSchema>;
export type HubRunModel = z.infer<typeof hubRunModelSchema>;
export type StoredRunModel = z.infer<typeof storedRunModelSchema>;
/** Whether a linked model is a pointer to a Hub repo, as opposed to a checkpoint Visin keeps. */
export const isHubRunModel = (model: RunModel): model is HubRunModel => typeof (model as HubRunModel).repo === 'string';

export const trainingSummarySchema = z
  .object({
    epochCount: z.number(),
    lastEpoch: z.number().nullable(),
    metrics: z
      .array(
        z
          .object({
            path: z.string(),
            direction: z.enum(['higher', 'lower']),
            directionFrom: z.enum(['taxonomy', 'default']),
            best: z.object({ value: z.number(), epoch: z.number() }),
            last: z.object({ value: z.number(), epoch: z.number() })
          })
          .loose()
      )
      .catch([]),
    // A pointer to a Hub repo, or a checkpoint Visin keeps itself. Each model is read on its own terms: one that does
    // not fit is left out, never the whole list.
    models: z
      .array(z.unknown())
      .transform((items) =>
        items.flatMap((item) => {
          const parsed = runModelSchema.safeParse(item);
          return parsed.success ? [parsed.data] : [];
        })
      )
      .catch([]),
    provenance: z
      .object({
        git: z
          .object({ commit: z.string(), branch: z.string().optional(), dirty: z.boolean().optional() })
          .loose()
          .optional(),
        command: z.string().optional()
      })
      .loose()
      .optional()
  })
  .loose();
export type TrainingSummary = z.infer<typeof trainingSummarySchema>;

export const trainingWithEpochsSchema = z
  .object({
    training: trainingSchema,
    epochs: z.array(epochSchema).catch([]),
    /**
     * How many epochs the run actually has, which is not `epochs.length` when
     * the response was sampled. Optional so a vision-service that predates the
     * `sample` parameter still parses; the caller falls back to counting.
     */
    totalEpochs: z.number().optional()
  })
  .loose();

export type Training = z.infer<typeof trainingSchema>;
export type Epoch = z.infer<typeof epochSchema>;
