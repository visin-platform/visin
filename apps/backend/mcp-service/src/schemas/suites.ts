import { z } from 'zod';
import { pagination } from './common';
import { licenseSchema } from './datasets';

/** A suite: a written-down way of scoring a model. Results on one suite version can be compared. */
export const suiteSchema = z
  .object({
    _id: z.string(),
    slug: z.string(),
    version: z.number(),
    name: z.string(),
    description: z.string().optional(),
    visibility: z.enum(['private', 'public']).catch('private'),
    digest: z.string().optional(),
    archivedAt: z.string().optional(),
    /** what the publisher says about the evaluated data; absent means unstated */
    dataTerms: z
      .object({ license: licenseSchema.optional(), sourceUrl: z.string().optional(), credit: z.string().optional() })
      .loose()
      .optional()
      .catch(undefined),
    protocol: z
      .object({
        task: z.string().optional(),
        split: z.string().optional(),
        aggregation: z.string().optional(),
        samples: z.object({ weight: z.string().optional() }).loose().optional(),
        conditions: z.array(z.object({ name: z.string(), sampleCount: z.number().optional() }).loose()).catch([]),
        metrics: z
          .array(
            z
              .object({
                key: z.string(),
                direction: z.enum(['max', 'min']).catch('max'),
                unit: z.string().optional(),
                headline: z.boolean().optional()
              })
              .loose()
          )
          .catch([])
      })
      .loose()
  })
  .loose();

export const suitesResponseSchema = z
  .object({ suites: z.array(suiteSchema), pagination: pagination.optional() })
  .loose();

/**
 * Where a checkpoint lives. Only its kind is required: each kind's own fields are read where it is named
 * (`checkpointNames` in tools/evaluation.ts), so a kind this server does not know yet is shown by its kind, not lost.
 */
const checkpointSchema = z.object({ kind: z.string() }).loose().optional().catch(undefined);

const evidenceLevel = z.enum(['observed', 'reported', 'attested', 'none']).optional().catch(undefined);

export const leaderboardSchema = z
  .object({
    suite: z
      .object({
        slug: z.string(),
        version: z.number(),
        name: z.string(),
        headline: z
          .object({ key: z.string(), direction: z.enum(['max', 'min']).catch('max'), unit: z.string().optional() })
          .loose()
      })
      .loose(),
    scope: z.object({ candidates: z.number().catch(0) }).loose(),
    entries: z.array(
      z
        .object({
          evaluationId: z.string(),
          rank: z.number(),
          attempts: z.number().catch(1),
          checkpoint: checkpointSchema,
          evidenceLevel,
          summary: z
            .object({
              headline: z.object({ value: z.number() }).loose(),
              worst: z.object({ condition: z.string(), value: z.number() }).loose(),
              gap: z.number()
            })
            .loose()
        })
        .loose()
    ),
    unranked: z
      .array(
        z
          .object({
            state: z.string().catch('unknown'),
            reasons: z.array(z.object({ code: z.string() }).loose()).catch([])
          })
          .loose()
      )
      .catch([]),
    pagination: pagination.optional()
  })
  .loose();

/** One evaluation, with the scores the ranking uses when it is ranked. */
export const evaluationSchema = z
  .object({
    _id: z.string(),
    checkpoint: checkpointSchema,
    suite: z.object({ slug: z.string(), version: z.number() }).loose().optional(),
    validation: z
      .object({
        state: z.string(),
        evidence: evidenceLevel,
        scores: z
          .object({
            conditions: z.record(z.string(), z.record(z.string(), z.number())),
            overall: z.record(z.string(), z.number())
          })
          .loose()
          .optional()
      })
      .loose()
  })
  .loose();

const judgeReferenceSchema = z
  .object({
    total: z.number(),
    errorA: z.number(),
    errorB: z.number(),
    flips: z.number(),
    correctA: z.number(),
    correctB: z.number(),
    errorRateA: z.number(),
    errorRateB: z.number(),
    keepUnlessBothDeleteErrorRate: z.number(),
    reviewedErrorRate: z.number()
  })
  .loose();
export const judgePairSchema = z
  .object({
    evaluationA: z.string(),
    evaluationB: z.string(),
    suite: z.object({ slug: z.string(), version: z.number(), digest: z.string() }).loose(),
    fields: z.array(
      z
        .object({
          field: z.string(),
          groups: z.array(
            z
              .object({
                groupBy: z.enum(['overall', 'class', 'size', 'role']),
                value: z.string().optional(),
                count: z.number(),
                agreement: z.number(),
                divergence: z.number(),
                kappa: z.number().nullable(),
                binaryKappa: z.number().nullable().optional(),
                weightedDivergence: z.number().nullable(),
                reference: judgeReferenceSchema.optional()
              })
              .loose()
          )
        })
        .loose()
    )
  })
  .loose();
const sampleSideSchema = z.object({ fields: z.record(z.string(), z.string()), raw: z.string().optional() }).loose();
export const judgeDisagreementsSchema = z
  .object({
    field: z.string(),
    samples: z.array(
      z
        .object({
          id: z.string(),
          attrs: z.record(z.string(), z.unknown()),
          a: sampleSideSchema,
          b: sampleSideSchema,
          reference: z
            .object({ fields: z.record(z.string(), z.string()).optional() })
            .loose()
            .optional()
        })
        .loose()
    ),
    pagination: z.object({ page: z.number(), limit: z.number(), total: z.number(), pages: z.number() }).loose()
  })
  .loose();
export type JudgePair = z.infer<typeof judgePairSchema>;
export type JudgeDisagreements = z.infer<typeof judgeDisagreementsSchema>;

export type Suite = z.infer<typeof suiteSchema>;
export type Leaderboard = z.infer<typeof leaderboardSchema>;
export type EvaluationRecord = z.infer<typeof evaluationSchema>;
