import { callService, serviceUrl, type Query } from './http';
import {
  benchmarksResponseSchema,
  comparisonResponseSchema,
  dashboardStatsSchema,
  parseResponse,
  trainingConfigsResponseSchema,
  findingExportSchema,
  modelOutputsSchema,
  type ModelOutputs,
  type Config,
  projectSchema,
  projectsResponseSchema,
  evaluationSchema,
  judgePairSchema,
  judgeDisagreementsSchema,
  leaderboardSchema,
  suiteSchema,
  suitesResponseSchema,
  runEvaluationsResponseSchema,
  testResultOf,
  trainingSchema,
  trainingSummarySchema,
  trainingWithEpochsSchema,
  trainingsResponseSchema,
  type Benchmark,
  type ComparisonEntry,
  type DashboardStats,
  type EvaluationRecord,
  type JudgePair,
  type JudgeDisagreements,
  type Epoch,
  type Leaderboard,
  type Suite,
  type Project,
  type TestResult,
  type Training,
  type TrainingSummary,
  type Visualization,
  type Finding,
  findingSchema,
  findingsResponseSchema,
  visualizationSchema,
  visualizationTypesResponseSchema,
  visualizationsResponseSchema,
  paperForAssistantSchema,
  paperSearchSchema,
  paperPagesSchema,
  paperListSchema,
  type PaperList,
  type PaperForAssistant,
  type PaperSearch,
  type PaperPages
} from './schemas';

/**
 * The vision-service client.
 *
 * Every method parses at the boundary — see `schemas.ts` — so a tool never
 * builds an answer out of fields that silently arrived as `undefined`. The
 * base URL is resolved per call rather than at import, so a test can point the
 * client somewhere without re-importing the module.
 */

const base = (): string => serviceUrl('VISION');

const get = async <T>(
  schema: Parameters<typeof parseResponse<T>>[0],
  apiKey: string,
  path: string,
  query?: Query,
  timeoutMs?: number
): Promise<T> =>
  parseResponse(schema, path, await callService(base(), apiKey, 'GET', path, undefined, query, timeoutMs));

const post = async <T>(
  schema: Parameters<typeof parseResponse<T>>[0],
  apiKey: string,
  path: string,
  body: unknown
): Promise<T> => parseResponse(schema, path, await callService(base(), apiKey, 'POST', path, body));

export const vision = {
  listPapers: (apiKey: string, search?: string, limit?: number): Promise<PaperList> =>
    get(paperListSchema, apiKey, '/paper-documents', { search, limit }),

  getPaper: (apiKey: string, id: string): Promise<PaperForAssistant> =>
    get(paperForAssistantSchema, apiKey, `/paper-documents/${encodeURIComponent(id)}`),

  searchPaper: (apiKey: string, id: string, q: string, limit?: number): Promise<PaperSearch> =>
    get(paperSearchSchema, apiKey, `/paper-documents/${encodeURIComponent(id)}/search`, { q, limit }),

  readPaperPages: (apiKey: string, id: string, from: number, to?: number): Promise<PaperPages> =>
    get(paperPagesSchema, apiKey, `/paper-documents/${encodeURIComponent(id)}/pages`, { from, to }),

  listProjects: (apiKey: string, search?: string): Promise<Project[]> =>
    get(projectsResponseSchema, apiKey, '/projects', { search }),

  getProject: (apiKey: string, identifier: string): Promise<Project> =>
    get(projectSchema, apiKey, `/projects/${encodeURIComponent(identifier)}`),

  getDashboardStats: (apiKey: string, identifier: string): Promise<DashboardStats> =>
    get(dashboardStatsSchema, apiKey, `/projects/${encodeURIComponent(identifier)}/dashboard-stats`),

  createProject: (
    apiKey: string,
    body: {
      name: string;
      description?: string;
      visibility?: 'private' | 'public';
      owner?: { kind: 'user' | 'group'; id: string };
    }
  ): Promise<Project> => post(projectSchema, apiKey, '/projects', body),

  updateProject: async (
    apiKey: string,
    id: string,
    body: { name?: string; description?: string; visibility?: 'private' | 'public' }
  ): Promise<Project> =>
    parseResponse(
      projectSchema,
      `/projects/${id}`,
      await callService(base(), apiKey, 'PUT', `/projects/${encodeURIComponent(id)}`, body)
    ),

  listTrainings: (apiKey: string, query: Query): Promise<{ trainings: Training[]; pagination?: { total?: number } }> =>
    get(trainingsResponseSchema, apiKey, '/trainings', { page: 1, ...query }),

  listSuites: (
    apiKey: string,
    query: Query
  ): Promise<{ suites: Suite[]; pagination?: { total?: number; pages?: number } }> =>
    get(suitesResponseSchema, apiKey, '/suites', { limit: 100, ...query }),

  getSuite: (apiKey: string, slug: string, version: number | 'latest'): Promise<Suite> =>
    get(suiteSchema, apiKey, `/suites/${encodeURIComponent(slug)}/${version}`),

  getLeaderboard: (apiKey: string, slug: string, version: number | 'latest', query: Query): Promise<Leaderboard> =>
    get(leaderboardSchema, apiKey, `/suites/${encodeURIComponent(slug)}/${version}/leaderboard`, query),

  getEvaluation: (apiKey: string, id: string): Promise<EvaluationRecord> =>
    get(evaluationSchema, apiKey, `/evaluations/${encodeURIComponent(id)}`),

  compareJudges: (apiKey: string, a: string, b: string): Promise<JudgePair> =>
    get(
      judgePairSchema,
      apiKey,
      `/evaluations/${encodeURIComponent(a)}/compare/${encodeURIComponent(b)}`,
      undefined,
      60_000
    ),

  judgeDisagreements: (apiKey: string, a: string, b: string, query: Query): Promise<JudgeDisagreements> =>
    get(
      judgeDisagreementsSchema,
      apiKey,
      `/evaluations/${encodeURIComponent(a)}/disagreements/${encodeURIComponent(b)}`,
      query,
      60_000
    ),

  getTraining: (apiKey: string, id: string): Promise<Training> =>
    get(trainingSchema, apiKey, `/trainings/${encodeURIComponent(id)}`),

  /**
   * The hyperparameters a run was launched with.
   *
   * Reached through the run rather than `/configs/:id` because the run is what
   * the caller's access was checked against — the config library itself is
   * deliberately unscoped, and addressing it directly would read around that
   * check rather than through it.
   */
  getTrainingConfigs: (apiKey: string, id: string): Promise<Config[]> =>
    get(trainingConfigsResponseSchema, apiKey, `/trainings/${encodeURIComponent(id)}/configs`).then(
      (response) => response.configs
    ),

  /**
   * A run and its epochs, optionally sampled by the service rather than here.
   *
   * `sample` exists because a 100-epoch run answers this endpoint with 196 KB,
   * and sampling it down to a dozen points on this side means having already
   * paid to ship and parse all of it. Only callers that plot a curve pass it —
   * anything computing a best or worst epoch needs the whole series, and
   * asking for a sample there would quietly answer about the wrong epoch.
   */
  getTrainingWithEpochs: (
    apiKey: string,
    id: string,
    sample?: number
  ): Promise<{ training: Training; epochs: Epoch[]; totalEpochs?: number }> =>
    // `order` is an enum on vision-service (`sortOrderSchema`), not a Mongo
    // sort direction. Sending 1 was a 400 on every call, which took out
    // get_training and get_training_curve together.
    get(trainingWithEpochsSchema, apiKey, `/trainings/${encodeURIComponent(id)}/epochs`, {
      sortBy: 'epoch',
      order: 'asc',
      sample
    }),

  /** How a run did in one call: best epoch beside last per result, with the direction that made it best. */
  getTrainingSummary: (apiKey: string, id: string): Promise<TrainingSummary> =>
    get(trainingSummarySchema, apiKey, `/trainings/${encodeURIComponent(id)}/summary`),

  updateTraining: async (
    apiKey: string,
    id: string,
    body: { name?: string; description?: string; status?: string; tags?: string[] }
  ): Promise<Training> =>
    parseResponse(
      trainingSchema,
      `/trainings/${id}`,
      await callService(base(), apiKey, 'PUT', `/trainings/${encodeURIComponent(id)}`, body)
    ),

  compareTrainings: (apiKey: string, trainingIds: string[]): Promise<{ comparison: ComparisonEntry[] }> =>
    post(comparisonResponseSchema, apiKey, '/trainings/compare', { trainingIds }),

  /**
   * A test result is an evaluation a run reported, so this lists the run's evaluations with their results. `page` is sent
   * alongside `limit`, as everywhere, so a call asking for five gets five.
   *
   * The filter key is `trainingUuid`. Zod strips a key it does not define rather than rejecting it, so a wrong name would
   * be accepted, ignored, and answer with every run's results as though they belonged to the one asked about. Silence
   * is the danger here: a wrong answer that looks right.
   */
  listTestResults: async (apiKey: string, query: Query): Promise<{ testResults: TestResult[]; total?: number }> => {
    const { evaluations, pagination } = await get(runEvaluationsResponseSchema, apiKey, '/evaluations', {
      page: 1,
      include: 'results',
      ...query
    });
    return { testResults: evaluations.map(testResultOf), total: pagination?.total };
  },

  listBenchmarks: (apiKey: string, query: Query): Promise<{ benchmarks: Benchmark[] }> =>
    get(benchmarksResponseSchema, apiKey, '/benchmarks', { page: 1, ...query }),

  /**
   * The run is a path segment, not a query parameter.
   *
   * `/visualizations/training` without one is a real route that deliberately
   * returns every visualization there is — so sending `training_uuid` in the
   * query string was not a no-op filter, it was a request for all 8,000 frames
   * dressed up as a request for one run's 44.
   */
  listVisualizations: (
    apiKey: string,
    trainingUuid: string,
    query: Query
  ): Promise<{ visualizations: Visualization[]; total?: number }> =>
    get(visualizationsResponseSchema, apiKey, `/visualizations/training/${encodeURIComponent(trainingUuid)}`, {
      page: 1,
      ...query
    }),

  listVisualizationTypes: (apiKey: string, trainingUuid: string): Promise<{ types: string[] }> =>
    get(visualizationTypesResponseSchema, apiKey, '/visualizations/types', {
      training_uuid: trainingUuid
    }),

  /** What a stored model produced, its checkpoint's scores and provenance. `training` is the run's `_id`. */
  getModelOutputs: (apiKey: string, training: string, modelId: string): Promise<ModelOutputs> =>
    get(
      modelOutputsSchema,
      apiKey,
      `/trainings/${encodeURIComponent(training)}/models/${encodeURIComponent(modelId)}/outputs`
    ),

  getVisualization: (apiKey: string, uuid: string): Promise<Visualization> =>
    get(visualizationSchema, apiKey, `/visualizations/${encodeURIComponent(uuid)}`),

  listFindings: (apiKey: string, query: Query): Promise<Finding[]> =>
    get(findingsResponseSchema, apiKey, '/findings', query),

  getFinding: (apiKey: string, id: string): Promise<Finding> =>
    get(findingSchema, apiKey, `/findings/${encodeURIComponent(id)}`),

  exportFinding: (apiKey: string, id: string, query?: Query): Promise<{ filename: string; tex: string }> =>
    get(findingExportSchema, apiKey, `/findings/${encodeURIComponent(id)}/latex`, query),

  createFinding: (
    apiKey: string,
    body: {
      project: string;
      training?: string;
      title: string;
      body: string;
      recommendations?: string;
      trainingIds?: string[];
    }
  ): Promise<Finding> => post(findingSchema, apiKey, '/findings', body)
};
