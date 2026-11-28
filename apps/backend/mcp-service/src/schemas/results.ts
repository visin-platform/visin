import { z } from 'zod';
import { pagination } from './common';

/** One class's scores under one condition. `.loose()` — runs record extras. */
const classScoresSchema = z
  .object({
    iou: z.number().optional(),
    precision: z.number().optional(),
    recall: z.number().optional(),
    f1_score: z.number().optional(),
    ap: z.number().optional()
  })
  .loose();

/**
 * What sits under a condition, which is not one shape.
 *
 * A named condition maps to per-class score objects; the top-level `overall`
 * maps straight to summary scalars (`mIoU_foreground`, `fw_iou`, ...). Demanding
 * objects everywhere failed the whole parse on that one key, and the `.catch({})`
 * that used to sit here turned the failure into an empty result — so the tool
 * printed a header with no rows under it and looked merely uninteresting rather
 * than broken.
 */
const conditionEntrySchema = z.union([classScoresSchema, z.number()]);

export const testResultSchema = z
  .object({
    _id: z.string(),
    epoch: z.number().optional(),
    test_uuid: z.string().optional(),
    epoch_uuid: z.string().optional(),
    timestamp: z.string().optional(),
    // `.default({})` for a row that has none, but deliberately no `.catch`:
    // a shape this permissive failing means the contract really has moved, and
    // that should surface as a named ShapeError rather than as empty output.
    test_results: z.record(z.string(), z.record(z.string(), conditionEntrySchema)).default({}),
    training: z
      .object({ _id: z.string(), name: z.string(), uuid: z.string().optional() })
      .loose()
      .nullable()
      .optional()
  })
  .loose();

/**
 * What a run's checkpoints scored, as `/evaluations` lists it with `include=results`: the result blob stays open
 * here (a suite's result may carry keys the breakdown has no use for), and `testResultOf` keeps the part that is a
 * condition-by-class breakdown.
 */
export const runEvaluationsResponseSchema = z
  .object({
    evaluations: z.array(
      z
        .object({
          _id: z.string(),
          uuid: z.string().optional(),
          source: z.object({ epochUuid: z.string().optional(), epoch: z.number().optional() }).loose().optional(),
          executedAt: z.string().optional(),
          receivedAt: z.string().optional(),
          results: z.record(z.string(), z.unknown()).default({}),
          run: z.object({ _id: z.string(), name: z.string(), uuid: z.string().optional() }).loose().optional()
        })
        .loose()
    ),
    pagination: pagination.optional()
  })
  .loose();
export type RunEvaluation = z.infer<typeof runEvaluationsResponseSchema>['evaluations'][number];

/** The breakdown of one evaluation: its conditions, each a set of classes (and summary scalars). Anything else is left out. */
export function testResultOf(row: RunEvaluation): TestResult {
  const breakdown: Record<string, Record<string, z.infer<typeof conditionEntrySchema>>> = {};
  for (const [condition, entries] of Object.entries(row.results)) {
    const parsed = z.record(z.string(), conditionEntrySchema).safeParse(entries);
    if (parsed.success) breakdown[condition] = parsed.data;
  }
  return {
    _id: row._id,
    ...(row.source?.epoch !== undefined ? { epoch: row.source.epoch } : {}),
    ...(row.uuid ? { test_uuid: row.uuid } : {}),
    ...(row.source?.epochUuid ? { epoch_uuid: row.source.epochUuid } : {}),
    ...((row.executedAt ?? row.receivedAt) ? { timestamp: row.executedAt ?? row.receivedAt } : {}),
    test_results: breakdown,
    ...(row.run ? { training: row.run } : {})
  };
}

const benchmarkResultSchema = z
  .object({
    model_name: z.string().optional(),
    backbone: z.string().optional(),
    modality: z.string().optional(),
    dataset: z.string().optional(),
    image_size: z.number().optional(),
    total_parameters_m: z.number().optional(),
    trainable_parameters_m: z.number().optional(),
    flops_giga: z.number().optional(),
    mean_time_ms: z.number().optional(),
    fps: z.number().optional(),
    gpu_memory_mean_mb: z.number().optional(),
    gpu_memory_max_mb: z.number().optional(),
    ram_memory_mean_mb: z.number().optional(),
    device: z.string().optional()
  })
  .loose();

export const benchmarkSchema = z
  .object({
    _id: z.string(),
    epoch: z.number().optional(),
    timestamp: z.string().optional(),
    system_info: z
      .object({
        cpu_count: z.number().optional(),
        memory_total_gb: z.number().optional(),
        gpu_name: z.string().optional(),
        gpu_memory_total_gb: z.number().optional()
      })
      .loose()
      .optional(),
    results: z.array(benchmarkResultSchema).catch([])
  })
  .loose();

export const benchmarksResponseSchema = z
  .object({
    benchmarks: z.array(benchmarkSchema),
    pagination: pagination.optional()
  })
  .loose();

export type TestResult = z.infer<typeof testResultSchema>;
export type Benchmark = z.infer<typeof benchmarkSchema>;
