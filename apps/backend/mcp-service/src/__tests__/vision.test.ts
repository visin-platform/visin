import { vi, type Mock } from 'vitest';
vi.mock('../http', async () => {
  const module = await (async () => ({
    ...(await vi.importActual<typeof import('../http')>('../http')),
    callService: vi.fn()
  }))();
  return Object.assign({ default: module }, module);
});

import { callService } from '../http';
import { ShapeError } from '../schemas';
import { vision } from '../vision';

const called = callService as unknown as Mock;

/** The last call's (method, path, body, query), for readable assertions. */
const lastCall = () => {
  const [base, key, method, path, body, query] = called.mock.calls[0];
  return { base, key, method, path, body, query };
};

beforeEach(() => {
  vi.clearAllMocks();
  process.env.VISION_SERVICE_URL = 'http://vision-service:4010';
});

afterAll(() => delete process.env.VISION_SERVICE_URL);

describe('routing', () => {
  it('sends every call to vision-service with the forwarded key', async () => {
    called.mockResolvedValue([]);

    await vision.listProjects('vsn_live_abc');

    expect(lastCall()).toMatchObject({
      base: 'http://vision-service:4010',
      key: 'vsn_live_abc',
      method: 'GET',
      path: '/projects'
    });
  });

  it('escapes an identifier rather than pasting it into the path', async () => {
    // A slug is user-supplied; a stray slash would silently address a different
    // endpoint.
    called.mockResolvedValue({ _id: 'p1', name: 'x' });

    await vision.getProject('k', 'road/side');

    expect(lastCall().path).toBe('/projects/road%2Fside');
  });

  it('asks for epochs in epoch order, as a word not a number', async () => {
    // `order` is an enum on vision-service, not a Mongo sort direction. Sending
    // 1 was a 400 on every call, which took out get_training and
    // get_training_curve together.
    called.mockResolvedValue({ training: { _id: 't1', name: 'x' }, epochs: [] });

    await vision.getTrainingWithEpochs('k', 't1');

    expect(lastCall()).toMatchObject({
      path: '/trainings/t1/epochs',
      query: { sortBy: 'epoch', order: 'asc' }
    });
  });

  it('sends page alongside limit, or the endpoint ignores the limit entirely', async () => {
    // Send both pagination keys when listing evaluations, as on every list call.
    called.mockResolvedValue({ evaluations: [] });

    await vision.listTestResults('k', { limit: 5 });

    expect(lastCall().query).toMatchObject({ page: 1, limit: 5 });
  });

  it('lets a caller override the page rather than pinning it to the first', async () => {
    called.mockResolvedValue({ evaluations: [] });

    await vision.listTestResults('k', { page: 3, limit: 5 });

    expect(lastCall().query).toMatchObject({ page: 3 });
  });

  it('posts a comparison as a body, not a query string', async () => {
    called.mockResolvedValue({ comparison: [] });

    await vision.compareTrainings('k', ['t1', 't2']);

    expect(lastCall()).toMatchObject({
      method: 'POST',
      path: '/trainings/compare',
      body: { trainingIds: ['t1', 't2'] }
    });
  });

  it('sends an update as a PUT', async () => {
    called.mockResolvedValue({ _id: 't1', name: 'x', status: 'completed', tags: [] });

    await vision.updateTraining('k', 't1', { name: 'x' });

    expect(lastCall()).toMatchObject({ method: 'PUT', path: '/trainings/t1' });
  });

  it.each([
    [
      'getDashboardStats',
      () => vision.getDashboardStats('k', 'roadside'),
      {
        trainingStats: {
          totalTrainings: 0,
          totalTime: 0,
          totalEpochs: 0,
          avgEpochTime: 0,
          totalCpuCost: 0,
          totalGpuCost: 0,
          totalCost: 0
        },
        testResultsCount: 0,
        visualizationsCount: 0,
        benchmarksCount: 0
      },
      { method: 'GET', path: '/projects/roadside/dashboard-stats' }
    ],
    [
      'getTraining',
      () => vision.getTraining('k', 't1'),
      { _id: 't1', name: 'run' },
      { method: 'GET', path: '/trainings/t1' }
    ],
    [
      'listTestResults',
      () => vision.listTestResults('k', { trainingUuid: 'u1' }),
      { evaluations: [] },
      { method: 'GET', path: '/evaluations', query: { page: 1, include: 'results', trainingUuid: 'u1' } }
    ],
    [
      'listBenchmarks',
      () => vision.listBenchmarks('k', { training_uuid: 'u1' }),
      { benchmarks: [] },
      { method: 'GET', path: '/benchmarks', query: { training_uuid: 'u1' } }
    ],
    [
      'getTrainingConfigs',
      () => vision.getTrainingConfigs('k', 't1'),
      { configs: [{ summary: 'base', config_data: { lr: 0.1 } }] },
      // Through the run, not `/configs/:id`: the run is what the caller's
      // access was checked against, and the config library is unscoped.
      { method: 'GET', path: '/trainings/t1/configs' }
    ],
    [
      'getTrainingSummary',
      () => vision.getTrainingSummary('k', 't/1'),
      {
        epochCount: 3,
        lastEpoch: 3,
        metrics: [
          {
            path: 'val.loss',
            direction: 'lower',
            directionFrom: 'default',
            best: { value: 0.2, epoch: 3 },
            last: { value: 0.2, epoch: 3 }
          }
        ],
        models: [{ repo: 'acme/m', revision: 'a'.repeat(40) }]
      },
      // One call for what get_training used to compute from every epoch.
      { method: 'GET', path: '/trainings/t%2F1/summary' }
    ],
    [
      'exportFinding',
      () => vision.exportFinding('k', 'f1', { selectBy: 'val.loss', direction: 'min' }),
      { filename: 'f.tex', tex: '\\subsection{x}' },
      {
        method: 'GET',
        path: '/findings/f1/latex',
        query: { selectBy: 'val.loss', direction: 'min' }
      }
    ],
    [
      'listVisualizations',
      () => vision.listVisualizations('k', 't-uuid', { limit: 20 }),
      { visualizations: [] },
      {
        method: 'GET',
        path: '/visualizations/training/t-uuid',
        query: { page: 1, limit: 20 }
      }
    ],
    [
      'listVisualizationTypes',
      () => vision.listVisualizationTypes('k', 't-uuid'),
      { types: ['overlay'] },
      { method: 'GET', path: '/visualizations/types', query: { training_uuid: 't-uuid' } }
    ],
    [
      'getVisualization',
      () => vision.getVisualization('k', 'v1'),
      { visualization_uuid: 'v1', type: 'overlay' },
      { method: 'GET', path: '/visualizations/v1' }
    ],
    [
      'getModelOutputs',
      () => vision.getModelOutputs('k', 't1', 'm1'),
      {
        run: { id: 't1', name: 'Run', epoch: 9 },
        model: { id: 'm1', format: 'pth', file: '/api/trainings/t1/models/m1/file' },
        checkpoint: { epoch: 9 },
        metrics: { epoch: 9 }
      },
      { method: 'GET', path: '/trainings/t1/models/m1/outputs' }
    ],
    [
      'listFindings',
      () => vision.listFindings('k', { project: 'p1' }),
      [],
      { method: 'GET', path: '/findings', query: { project: 'p1' } }
    ],
    [
      'getFinding',
      () => vision.getFinding('k', 'f1'),
      {
        _id: 'f1',
        projectId: 'p1',
        title: 'T',
        body: 'B',
        trainingIds: [],
        authorKind: 'assistant',
        authorLabel: 'Claude'
      },
      { method: 'GET', path: '/findings/f1' }
    ],
    [
      'createFinding',
      () => vision.createFinding('k', { project: 'p1', title: 'T', body: 'B' }),
      {
        _id: 'f1',
        projectId: 'p1',
        title: 'T',
        body: 'B',
        trainingIds: [],
        authorKind: 'assistant',
        authorLabel: 'Claude'
      },
      { method: 'POST', path: '/findings', body: { project: 'p1', title: 'T', body: 'B' } }
    ],
    [
      'createProject',
      () => vision.createProject('k', { name: 'Roadside' }),
      { _id: 'p1', name: 'Roadside' },
      { method: 'POST', path: '/projects', body: { name: 'Roadside' } }
    ],
    [
      'updateProject',
      () => vision.updateProject('k', 'p1', { name: 'Renamed' }),
      { _id: 'p1', name: 'Renamed' },
      { method: 'PUT', path: '/projects/p1', body: { name: 'Renamed' } }
    ]
  ])('routes %s to the right verb and path', async (_name, invoke, payload, expected) => {
    called.mockResolvedValue(payload);

    await invoke();

    expect(lastCall()).toMatchObject(expected);
  });
});

describe('suites and rankings', () => {
  const suite = {
    _id: 's1',
    slug: 'road-test',
    version: 1,
    name: 'Road',
    visibility: 'public',
    protocol: { conditions: [{ name: 'day' }], metrics: [{ key: 'm', direction: 'max', headline: true }] }
  };
  const board = {
    suite: { slug: 'road-test', version: 1, name: 'Road', headline: { key: 'm', direction: 'max' } },
    scope: { candidates: 2 },
    entries: [
      {
        evaluationId: 'e1',
        rank: 1,
        attempts: 1,
        checkpoint: { kind: 'local', label: 'A' },
        summary: { headline: { value: 0.7 }, worst: { condition: 'day', value: 0.6 }, gap: 0.1 }
      }
    ],
    unranked: []
  };

  it('lists suites with a page of a hundred unless told otherwise, and the filters it was given', async () => {
    called.mockResolvedValue({ suites: [suite] });
    expect((await vision.listSuites('k', { projectId: 'road-seg' })).suites[0].slug).toBe('road-test');
    expect(lastCall()).toMatchObject({ method: 'GET', path: '/suites', query: { limit: 100, projectId: 'road-seg' } });
  });

  it('reads one suite by slug and version, or the latest, escaping the slug', async () => {
    called.mockResolvedValue(suite);
    await vision.getSuite('k', 'road/test', 'latest');
    expect(lastCall().path).toBe('/suites/road%2Ftest/latest');
    called.mockClear();
    called.mockResolvedValue(suite);
    expect((await vision.getSuite('k', 'road-test', 2)).protocol.metrics[0].key).toBe('m');
    expect(lastCall().path).toBe('/suites/road-test/2');
  });

  it('reads a ranking with the page, limit and evidence it was asked for', async () => {
    called.mockResolvedValue(board);
    const result = await vision.getLeaderboard('k', 'road-test', 1, { limit: 5, page: 2, evidence: 'observed' });
    expect(result.entries[0]).toMatchObject({ evaluationId: 'e1', rank: 1 });
    expect(lastCall()).toMatchObject({
      path: '/suites/road-test/1/leaderboard',
      query: { limit: 5, page: 2, evidence: 'observed' }
    });
  });

  it('reads one evaluation with its ranked scores, and refuses a ranking that has drifted from the contract', async () => {
    called.mockResolvedValue({
      _id: 'e1',
      validation: { state: 'eligible', scores: { conditions: { day: { m: 0.6 } }, overall: { m: 0.7 } } }
    });
    expect((await vision.getEvaluation('k', 'e1')).validation.scores?.overall.m).toBe(0.7);
    expect(lastCall().path).toBe('/evaluations/e1');
    called.mockResolvedValue({ ...board, entries: [{ evaluationId: 'e1' }] });
    await expect(vision.getLeaderboard('k', 'road-test', 1, {})).rejects.toBeInstanceOf(ShapeError);
  });

  it('validates and forwards judge pair and disagreement queries with a longer computation deadline', async () => {
    called.mockResolvedValue({
      evaluationA: 'e1',
      evaluationB: 'e2',
      suite: { slug: 'road-test', version: 1, digest: 'd' },
      fields: []
    });
    expect((await vision.compareJudges('k', 'e1', 'e2')).evaluationA).toBe('e1');
    expect(lastCall().path).toBe('/evaluations/e1/compare/e2');
    expect(called.mock.calls[0][6]).toBe(60_000);
    called.mockClear();
    called.mockResolvedValue({ field: 'outcome', samples: [], pagination: { page: 1, limit: 5, total: 0, pages: 0 } });
    await vision.judgeDisagreements('k', 'e1', 'e2', { class: 'a', limit: 5 });
    expect(lastCall()).toMatchObject({ path: '/evaluations/e1/disagreements/e2', query: { class: 'a', limit: 5 } });
    expect(called.mock.calls[0][6]).toBe(60_000);
    called.mockResolvedValue({ field: 'outcome', samples: [{}] });
    await expect(vision.judgeDisagreements('k', 'e1', 'e2', {})).rejects.toBeInstanceOf(ShapeError);
  });
});

describe('parsing at the boundary', () => {
  it('returns the parsed value when the service answers as expected', async () => {
    called.mockResolvedValue({
      trainings: [{ _id: 't1', name: 'baseline', status: 'completed' }],
      pagination: { total: 1 }
    });

    const { trainings } = await vision.listTrainings('k', {});

    expect(trainings[0].name).toBe('baseline');
    expect(trainings[0].tags).toEqual([]);
  });

  it('raises a ShapeError naming the path when the contract has drifted', async () => {
    // Rather than building an answer from undefined and reporting it as fact.
    called.mockResolvedValue({ trainings: { not: 'an array' } });

    await expect(vision.listTrainings('k', {})).rejects.toBeInstanceOf(ShapeError);
    await expect(vision.listTrainings('k', {})).rejects.toThrow('/trainings');
  });

  it('raises a ShapeError on a bad single-object response too', async () => {
    called.mockResolvedValue({ name: 'missing an id' });

    await expect(vision.getProject('k', 'p1')).rejects.toBeInstanceOf(ShapeError);
  });
});

describe('papers', () => {
  const paper = {
    paper: {
      id: 'p/1',
      title: 'CLFTv2',
      authors: [{ name: 'Ann' }],
      tags: [],
      results: [{ kind: 'training', available: true, ref: 't1', name: 'run' }]
    },
    document: { status: 'ready', pageCount: 12 }
  };

  it('reads a paper and its text state through the read-only assistant route, escaping the id', async () => {
    called.mockResolvedValue(paper);
    await expect(vision.getPaper('k', 'p/1')).resolves.toMatchObject({
      paper: { title: 'CLFTv2' },
      document: { status: 'ready', pageCount: 12 }
    });
    expect(lastCall()).toMatchObject({ method: 'GET', path: '/paper-documents/p%2F1' });
  });

  it('treats a state it does not know as a failed read, so a newer server cannot break the tool', async () => {
    called.mockResolvedValue({ ...paper, document: { status: 'archived' } });
    await expect(vision.getPaper('k', 'p1')).resolves.toMatchObject({ document: { status: 'failed' } });
  });

  it('searches the text and reads pages with the query it was given', async () => {
    called.mockResolvedValue({
      query: 'mIoU',
      pageCount: 12,
      hits: [{ page: 7, score: 3, snippets: ['Val mean IoU 0.7591'] }]
    });
    await expect(vision.searchPaper('k', 'p1', 'mIoU', 3)).resolves.toMatchObject({ hits: [{ page: 7 }] });
    expect(lastCall()).toMatchObject({ path: '/paper-documents/p1/search', query: { q: 'mIoU', limit: 3 } });

    called.mockClear();
    called.mockResolvedValue({ pageCount: 12, next: 5, pages: [{ page: 3, text: 'Method' }] });
    await expect(vision.readPaperPages('k', 'p1', 3, 8)).resolves.toMatchObject({ next: 5 });
    expect(lastCall()).toMatchObject({ path: '/paper-documents/p1/pages', query: { from: 3, to: 8 } });
  });

  it('refuses an answer that is not a paper, rather than building words out of nothing', async () => {
    called.mockResolvedValue({ paper: { title: 'no id' } });
    await expect(vision.getPaper('k', 'p1')).rejects.toBeInstanceOf(ShapeError);
    called.mockResolvedValue({ hits: 'many' });
    await expect(vision.searchPaper('k', 'p1', 'x')).rejects.toBeInstanceOf(ShapeError);
    called.mockResolvedValue({ pages: [{ page: 'three' }] });
    await expect(vision.readPaperPages('k', 'p1', 1)).rejects.toBeInstanceOf(ShapeError);
  });
});
