import { vi, type Mock } from 'vitest';
import { assertResourceWrite } from '../../services/writeAccessService';
import { notifyRunFinished } from '../../clients/chatNotifier';
vi.mock('../../clients/chatNotifier', () => ({ notifyRunFinished: vi.fn() }));
import { ForbiddenError } from '@visin/backend-core';
vi.mock('../../services/suiteService', () => ({ readableSuite: vi.fn() }));
// These workflow tests stub the write-policy boundary. HTTP/Mongo integration
// tests exercise the real owner/group policy, parent resolution, and denial effects.
vi.mock('../../services/writeAccessService', async () => {
  const module = await (async () => ({
    ...(await vi.importActual<typeof import('../../services/writeAccessService')>('../../services/writeAccessService')),
    assertResourceWrite: vi.fn(async function (resource: unknown) {
      if (!resource)
        throw new (await vi.importActual<typeof import('@visin/backend-core')>('@visin/backend-core')).ForbiddenError();
    }),
    assertLibraryWrite: vi.fn(),
    assertDatasetWrite: vi.fn(),
    assertEpochWrite: vi.fn(async function (uuid: string) {
      const epoch = await (await import('../../models/Epoch')).default.findOne({ epoch_uuid: uuid });
      if (!epoch)
        throw new (await vi.importActual<typeof import('@visin/backend-core')>('@visin/backend-core')).ForbiddenError();
      return epoch;
    })
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Training', async () => {
  const module = await (() => {
    const ctor = Object.assign(vi.fn(), {
      find: vi.fn(),
      findOne: vi.fn(),
      countDocuments: vi.fn(),
      aggregate: vi.fn(),
      distinct: vi.fn()
    });
    return { __esModule: true, default: ctor };
  })();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Epoch', async () => {
  const module = await (() => ({
    __esModule: true,
    default: { find: vi.fn(), updateMany: vi.fn(), aggregate: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Evaluation', async () => {
  const module = await (() => ({
    __esModule: true,
    default: { updateMany: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Benchmark', async () => {
  const module = await (() => ({
    __esModule: true,
    default: { find: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Config', async () => {
  const module = await (() => ({
    __esModule: true,
    default: { find: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Project', async () => {
  const module = await (() => ({
    __esModule: true,
    default: { find: vi.fn(), findOne: vi.fn(), findById: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../models/Comparison', async () => {
  const module = await (() => ({
    __esModule: true,
    default: { updateMany: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../services/resultAggregation', async () => {
  const module = await (() => ({
    latestResultsByRun: vi.fn()
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../services/projectAccessService', async () => {
  const module = await (async () => {
    const checkProjectAccess = vi.fn();
    return {
      ...(await vi.importActual<typeof import('../../services/projectAccessService')>(
        '../../services/projectAccessService'
      )),
      getEditableProjectIds: vi.fn().mockResolvedValue(['p1']),
      checkProjectAccess,
      // Delegates straight through, so these tests keep asserting on
      // checkProjectAccess per row; the memoization itself is covered in
      // projectAccessService.test.ts against the real implementation.
      createProjectAccessChecker: (userId?: string) => (projectId?: string | null) =>
        checkProjectAccess(userId, projectId),
      getVisibleProjectIds: vi.fn()
    };
  })();
  return Object.assign({ default: module }, module);
});

import { trainingService } from '../../services/trainingService';
import { readableSuite } from '../../services/suiteService';
import type { TrainingWithMetrics } from '../../services/trainingService';
import Training from '../../models/Training';
import Epoch from '../../models/Epoch';
import Evaluation from '../../models/Evaluation';
import Benchmark from '../../models/Benchmark';
import Project from '../../models/Project';
import Comparison from '../../models/Comparison';
import Config from '../../models/Config';
import { Types } from 'mongoose';
import { latestResultsByRun } from '../../services/resultAggregation';
import { checkProjectAccess, getVisibleProjectIds } from '../../services/projectAccessService';

const mockedTraining = Training as unknown as Mock & Record<string, Mock>;
const mockedEpoch = Epoch as unknown as Record<string, Mock>;
const mockedEvaluation = Evaluation as unknown as Record<string, Mock>;
const mockedBenchmark = Benchmark as unknown as Record<string, Mock>;
const mockedProject = Project as unknown as Record<string, Mock>;
const mockedComparison = Comparison as unknown as Record<string, Mock>;
const mockedConfig = Config as unknown as Record<string, Mock>;
const mockedCheckAccess = checkProjectAccess as Mock;
const mockedVisibleProjects = getVisibleProjectIds as Mock;
const mockedAggregated = latestResultsByRun as Mock;

const VALID_ID = 'a'.repeat(24);

type AnyDoc = Record<string, unknown>;

const trainingDoc = (id: string, overrides: AnyDoc = {}): AnyDoc => ({
  _id: { toString: () => id },
  uuid: `uuid-${id}`,
  name: `Training ${id}`,
  projectId: 'p1',
  status: 'completed',
  toObject() {
    return { _id: this._id, name: this.name, projectId: this.projectId };
  },
  save: vi.fn().mockImplementation(function (this: unknown) {
    return Promise.resolve(this);
  }),
  ...overrides
});

const mockFindChain = (docs: unknown[]) => {
  const chain = {
    sort: vi.fn().mockReturnThis(),
    collation: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(docs)
  };
  mockedTraining.find.mockReturnValue(chain);
  return chain;
};

const mockProjectSelect = (ids: string[]) => {
  const select = vi.fn().mockResolvedValue(ids.map((id) => ({ _id: { toString: () => id } })));
  mockedProject.find.mockReturnValue({ select });
  return select;
};

/**
 * `Project.find` serves two callers here: the visibility check, which chains
 * `.select('_id')`, and the cost-rate lookup, which passes a 'costing' projection
 * and awaits directly. This routes on the projection so one test can exercise both.
 */
const mockProjectFind = (visibleIds: string[], costingDocs: AnyDoc[] = []) => {
  mockedProject.find.mockImplementation(function (_filter: unknown, projection?: string) {
    return projection === 'costing'
      ? Promise.resolve(costingDocs)
      : { select: vi.fn().mockResolvedValue(visibleIds.map((id) => ({ _id: { toString: () => id } }))) };
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  mockedCheckAccess.mockResolvedValue(true);
  mockedVisibleProjects.mockResolvedValue(['p1']);
  // Cost-rate lookup: no project overrides unless a test says otherwise, so
  // costs fall back to the platform defaults.
  mockedProject.find.mockResolvedValue([]);
  mockedEpoch.aggregate.mockResolvedValue([]);
});

describe('getTrainings', () => {
  it('scopes an authenticated caller to trainings in visible projects', async () => {
    mockProjectSelect(['p1']);
    const doc = trainingDoc('t1');
    mockFindChain([doc]);
    mockedTraining.countDocuments.mockResolvedValue(1);
    mockedEpoch.aggregate.mockResolvedValue([{ _id: 't1', totalTime: 7200, epochCount: 2, maxEpoch: 2 }]);

    const result = await trainingService.getTrainings('u1', {}, { page: 2, limit: 10 });

    expect(mockedVisibleProjects).toHaveBeenCalledWith('u1');
    expect(mockedTraining.find).toHaveBeenCalledWith(
      expect.objectContaining({
        deletedAt: null,
        projectId: { $in: ['p1'] }
      })
    );
    expect((result.trainings[0] as TrainingWithMetrics).metrics.totalTime).toBe(7200);
    expect(result.pagination).toEqual({ page: 2, limit: 10, total: 1, pages: 1 });
  });

  it('scopes anonymous callers to public projects only', async () => {
    mockProjectSelect(['pub']);
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    const result = await trainingService.getTrainings(undefined, {}, {});

    expect(mockedVisibleProjects).toHaveBeenCalledWith(undefined);
    expect(mockedEpoch.aggregate).not.toHaveBeenCalled();
    expect(result.trainings).toEqual([]);
    expect(result.pagination.pages).toBe(0);
  });

  it('applies search, status, dataset, and tag filters', async () => {
    mockProjectSelect([]);
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    await trainingService.getTrainings('u1', { search: 'resnet', status: 'running', datasetId: 'd1', tags: ['a'] }, {});

    expect(mockedTraining.find).toHaveBeenCalledWith(
      expect.objectContaining({
        $text: { $search: 'resnet' },
        status: 'running',
        // a run names its dataset by id (older runs) or by reference (new ones)
        $and: expect.arrayContaining([{ $or: [{ datasetId: 'd1' }, { 'dataset.id': 'd1' }] }]),
        tags: { $in: ['a'] }
      })
    );
  });

  it('requires all tags when several are given', async () => {
    mockProjectSelect([]);
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    await trainingService.getTrainings('u1', { tags: ['a', 'b'] }, {});

    expect(mockedTraining.find).toHaveBeenCalledWith(expect.objectContaining({ tags: { $all: ['a', 'b'] } }));
  });

  it('leaves out runs carrying an excluded tag, alone or alongside wanted tags', async () => {
    mockProjectSelect([]);
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    await trainingService.getTrainings('u1', { excludeTags: ['broken'] }, {});
    expect(mockedTraining.find).toHaveBeenLastCalledWith(expect.objectContaining({ tags: { $nin: ['broken'] } }));

    await trainingService.getTrainings('u1', { tags: ['a', 'b'], excludeTags: ['broken'] }, {});
    expect(mockedTraining.find).toHaveBeenLastCalledWith(
      expect.objectContaining({ tags: { $all: ['a', 'b'], $nin: ['broken'] } })
    );
  });

  it('fetches only the named runs, ignoring ids that cannot be one', async () => {
    mockProjectSelect([]);
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    await trainingService.getTrainings('u1', { ids: ['64b7f1f77bcf86cd79943aaa', 'nope'] }, {});

    expect(mockedTraining.find).toHaveBeenLastCalledWith(
      expect.objectContaining({ _id: { $in: [new Types.ObjectId('64b7f1f77bcf86cd79943aaa')] } })
    );
  });

  it('filters by project when given, resolving slugs', async () => {
    mockedProject.findOne.mockResolvedValue({ _id: { toString: () => 'p9' } });
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    await trainingService.getTrainings('u1', { projectId: 'my-slug' }, {});

    expect(mockedProject.findOne).toHaveBeenCalledWith({ slug: 'my-slug' });
    expect(mockedTraining.find).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'p9' }));
  });

  it('falls back to id lookup when the slug misses', async () => {
    mockedProject.findOne.mockResolvedValue(null);
    mockedProject.findById.mockResolvedValue({ _id: { toString: () => 'p9' } });
    mockFindChain([]);
    mockedTraining.countDocuments.mockResolvedValue(0);

    await trainingService.getTrainings('u1', { projectId: VALID_ID }, {});

    expect(mockedProject.findById).toHaveBeenCalledWith(VALID_ID);
  });

  it('404s for an unknown project filter', async () => {
    mockedProject.findOne.mockResolvedValue(null);
    mockedProject.findById.mockResolvedValue(null);

    await expect(trainingService.getTrainings('u1', { projectId: 'ghost' }, {})).rejects.toThrow('Project not found');
  });

  it('403s when the caller cannot see the project filter', async () => {
    mockedProject.findOne.mockResolvedValue({ _id: { toString: () => 'p9' } });
    mockedCheckAccess.mockResolvedValue(false);

    await expect(trainingService.getTrainings('u1', { projectId: 'p9' }, {})).rejects.toThrow(
      'Access denied to project'
    );
  });

  it('fills default metrics for trainings absent from the aggregation', async () => {
    mockProjectSelect([]);
    mockFindChain([trainingDoc('t-solo')]);
    mockedTraining.countDocuments.mockResolvedValue(1);

    const result = await trainingService.getTrainings('u1', {}, {});

    expect((result.trainings[0] as TrainingWithMetrics).metrics).toEqual({
      totalTime: 0,
      epochCount: 0,
      maxEpoch: 0,
      lastEpochTimestamp: null,
      // the training's project has no rate card, so no money is reported
      cpuCost: undefined,
      gpuCost: undefined,
      totalCost: undefined,
      currency: undefined
    });
  });

  it('prices a training at its own project rates', async () => {
    const doc = trainingDoc('t-priced');
    doc.projectId = 'p1';
    mockFindChain([doc]);
    mockedTraining.countDocuments.mockResolvedValue(1);
    mockedEpoch.aggregate.mockResolvedValue([
      { _id: 't-priced', totalTime: 7200, epochCount: 2, maxEpoch: 2, lastEpochTimestamp: null }
    ]);
    mockProjectFind(
      ['p1'],
      [{ _id: { toString: () => 'p1' }, costing: { cpuRatePerHour: 1, gpuRatePerHour: 10, currency: 'USD' } }]
    );

    const result = await trainingService.getTrainings('u1', {}, {});
    const metrics = (result.trainings[0] as TrainingWithMetrics).metrics;

    // 2 hours at 1 + 10
    expect(metrics.cpuCost).toBeCloseTo(2);
    expect(metrics.gpuCost).toBeCloseTo(20);
    expect(metrics.totalCost).toBeCloseTo(22);
    expect(metrics.currency).toBe('USD');
  });
});

describe('getTrainingTags', () => {
  it('returns the distinct tags of the visible runs, sorted and deduplicated by Mongo', async () => {
    mockedTraining.distinct.mockResolvedValue(['zebra', 'alpha']);

    const tags = await trainingService.getTrainingTags('u1');

    expect(mockedVisibleProjects).toHaveBeenCalledWith('u1');
    expect(mockedTraining.distinct).toHaveBeenCalledWith(
      'tags',
      expect.objectContaining({
        deletedAt: null,
        projectId: { $in: ['p1'] }
      })
    );
    expect(tags).toEqual(['alpha', 'zebra']);
  });

  it('scopes an anonymous caller to public projects', async () => {
    mockedVisibleProjects.mockResolvedValue(['pub']);
    mockedTraining.distinct.mockResolvedValue([]);

    await trainingService.getTrainingTags(undefined);

    expect(mockedVisibleProjects).toHaveBeenCalledWith(undefined);
    expect(mockedTraining.distinct).toHaveBeenCalledWith(
      'tags',
      expect.objectContaining({
        projectId: { $in: ['pub'] }
      })
    );
  });

  it('drops the empty strings and non-strings a Mixed field can hold', async () => {
    mockedTraining.distinct.mockResolvedValue(['keep', '', null, 42, undefined]);

    expect(await trainingService.getTrainingTags('u1')).toEqual(['keep']);
  });

  it('never runs the epoch lookup the list endpoint needs', async () => {
    mockedTraining.distinct.mockResolvedValue(['a']);

    await trainingService.getTrainingTags('u1');

    expect(mockedTraining.aggregate).not.toHaveBeenCalled();
    expect(mockedTraining.find).not.toHaveBeenCalled();
  });
});

/** A query as `.lean()` ends it: the rows, as plain objects. */
const lean = (rows: unknown) => ({ lean: vi.fn().mockResolvedValue(rows) });

describe('getTrainingById / getTrainingByUuid / getTrainingWithEpochs', () => {
  it('404s when missing', async () => {
    mockedTraining.findOne.mockResolvedValue(null);

    await expect(trainingService.getTrainingById(VALID_ID, 'u1')).rejects.toThrow('Training not found');
    await expect(trainingService.getTrainingByUuid('uuid-x', 'u1')).rejects.toThrow('Training not found');
    await expect(trainingService.getTrainingWithEpochs(VALID_ID, 'u1', 'epoch', 1)).rejects.toThrow(
      'Training not found'
    );
  });

  it('403s when project access is denied', async () => {
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1'));
    mockedCheckAccess.mockResolvedValue(false);

    await expect(trainingService.getTrainingById(VALID_ID, 'u1')).rejects.toThrow();
    await expect(trainingService.getTrainingByUuid('uuid-x', 'u1')).rejects.toThrow();
    await expect(trainingService.getTrainingWithEpochs(VALID_ID, 'u1', 'epoch', 1)).rejects.toThrow();
  });

  it('returns the training and, for withEpochs, its sorted epochs', async () => {
    const doc = trainingDoc('t1');
    mockedTraining.findOne.mockResolvedValue(doc);

    await expect(trainingService.getTrainingById(VALID_ID, 'u1')).resolves.toBe(doc);
    await expect(trainingService.getTrainingByUuid('uuid-t1', 'u1')).resolves.toBe(doc);

    const epochs = [{ epoch: 1 }];
    const sort = vi.fn().mockReturnValue(lean(epochs));
    mockedEpoch.find.mockReturnValue({ sort });

    const result = await trainingService.getTrainingWithEpochs(VALID_ID, 'u1', 'epoch', 1);

    expect(mockedEpoch.find).toHaveBeenCalledWith({ trainingId: VALID_ID, deletedAt: null });
    expect(sort).toHaveBeenCalledWith({ epoch: 1 });
    expect(result).toEqual({ training: doc, epochs, totalEpochs: 1 });
  });

  it('samples evenly when asked, keeping the first and last epoch', async () => {
    // A 100-epoch run serializes to 196 KB. A caller plotting a dozen points
    // should not pay for the other 88, and slicing a full read afterwards
    // would save it the transfer but not this service the work.
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1'));
    mockedCheckAccess.mockResolvedValue(true);

    const ids = Array.from({ length: 100 }, (_, i) => ({ _id: `e${i}` }));
    const select = vi.fn().mockReturnValue({ sort: vi.fn().mockReturnValue(lean(ids)) });
    const fetched = [{ epoch: 0 }, { epoch: 99 }];
    mockedEpoch.find
      .mockReturnValueOnce({ select })
      .mockReturnValueOnce({ sort: vi.fn().mockReturnValue(lean(fetched)) });

    const result = await trainingService.getTrainingWithEpochs(VALID_ID, 'u1', 'epoch', 1, 5);

    // Only the five wanted documents are read, and the ends are among them.
    const second = mockedEpoch.find.mock.calls[1][0];
    expect(second._id.$in).toEqual(['e0', 'e25', 'e50', 'e74', 'e99']);
    expect(result.epochs).toBe(fetched);
    // The real length survives sampling, or the caller reports the run as
    // twelve epochs long.
    expect(result.totalEpochs).toBe(100);
  });

  it('returns every epoch, and its true count, when no sample is asked for', async () => {
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1'));
    mockedCheckAccess.mockResolvedValue(true);

    const epochs = [{ epoch: 1 }, { epoch: 2 }];
    mockedEpoch.find.mockReturnValue({ sort: vi.fn().mockReturnValue(lean(epochs)) });

    const result = await trainingService.getTrainingWithEpochs(VALID_ID, 'u1', 'epoch', 1);

    expect(result.epochs).toBe(epochs);
    expect(result.totalEpochs).toBe(2);
  });

  it('does not sample a run that is already shorter than the request', async () => {
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1'));
    mockedCheckAccess.mockResolvedValue(true);

    const ids = [{ _id: 'e0' }, { _id: 'e1' }];
    mockedEpoch.find
      .mockReturnValueOnce({ select: vi.fn().mockReturnValue({ sort: vi.fn().mockReturnValue(lean(ids)) }) })
      .mockReturnValueOnce({ sort: vi.fn().mockReturnValue(lean(ids)) });

    await trainingService.getTrainingWithEpochs(VALID_ID, 'u1', 'epoch', 1, 12);

    expect(mockedEpoch.find.mock.calls[1][0]._id.$in).toEqual(['e0', 'e1']);
  });
});

describe('createTraining', () => {
  beforeEach(() => {
    mockedTraining.mockImplementation(function (data: Record<string, unknown>) {
      return {
        ...data,
        save: vi.fn().mockResolvedValue({ ...data, _id: 'new-id' })
      };
    });
  });

  it('rejects a blank name', async () => {
    await expect(trainingService.createTraining('u1', { name: '   ' })).rejects.toThrow('Training name is required');
  });

  it('refuses a training without a project', async () => {
    await expect(trainingService.createTraining('u1', { name: 'T' })).rejects.toThrow('A training needs a project');
  });

  it('creates with a generated uuid and normalized tags', async () => {
    const result = await trainingService.createTraining('u1', {
      name: ' My Training ',
      tags: 'single-tag',
      projectId: 'slug'
    });

    const ctorArg = mockedTraining.mock.calls[0][0];
    expect(ctorArg.name).toBe('My Training');
    expect(ctorArg.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(ctorArg.tags).toEqual(['single-tag']);
    expect(ctorArg.status).toBe('pending');
    expect(result).toEqual(expect.objectContaining({ _id: 'new-id' }));
  });

  it('keeps a provided uuid and array tags', async () => {
    await trainingService.createTraining('u1', { name: 'T', uuid: 'fixed', tags: ['a', 'b'], projectId: 'slug' });

    const ctorArg = mockedTraining.mock.calls[0][0];
    expect(ctorArg.uuid).toBe('fixed');
    expect(ctorArg.tags).toEqual(['a', 'b']);
  });

  it('pins a sample suite and progress to an inference run', async () => {
    vi.mocked(readableSuite).mockResolvedValueOnce({
      slug: 'judges',
      version: 1,
      digest: 'a'.repeat(64),
      protocol: { samples: {} }
    } as never);
    await trainingService.createTraining('u1', {
      name: 'Judge',
      projectId: 'slug',
      kind: 'inference',
      suite: { slug: 'judges', version: 1 },
      progress: { done: 0, total: 10, unit: 'frame' }
    });
    expect(mockedTraining.mock.calls[0][0]).toMatchObject({
      kind: 'inference',
      suite: { slug: 'judges', version: 1, digest: 'a'.repeat(64) },
      progress: { done: 0, total: 10, unit: 'frame' }
    });
  });

  it('rejects progress on a training run and suites without samples', async () => {
    await expect(
      trainingService.createTraining('u1', {
        name: 'T',
        projectId: 'slug',
        progress: { done: 0, total: 1, unit: 'frame' }
      })
    ).rejects.toThrow('require an inference run');
    vi.mocked(readableSuite).mockResolvedValueOnce({ protocol: {} } as never);
    await expect(
      trainingService.createTraining('u1', {
        name: 'T',
        projectId: 'slug',
        kind: 'inference',
        suite: { slug: 'x', version: 1 }
      })
    ).rejects.toThrow('active sample suite');
  });

  it('reads a project the caller cannot see as not found, naming it', async () => {
    mockedProject.findOne.mockResolvedValue({ _id: 'p1' });
    mockedCheckAccess.mockResolvedValue(false);

    await expect(trainingService.createTraining('u1', { name: 'T', projectId: 'private' })).rejects.toThrow(
      'Project "private" not found'
    );
  });

  it('403s when the caller may read the project but not add to it', async () => {
    mockedProject.findOne.mockResolvedValue({ _id: 'p1' });
    vi.mocked(assertResourceWrite).mockRejectedValueOnce(new ForbiddenError('Write permission is required'));

    await expect(trainingService.createTraining('u1', { name: 'T', projectId: 'public' })).rejects.toThrow(
      'Write permission'
    );
  });

  it('resolves a project slug to its id', async () => {
    mockedProject.findOne.mockResolvedValue({ _id: { toString: () => 'p9' } });

    await trainingService.createTraining('u1', { name: 'T', projectId: 'slug' });

    expect(mockedTraining.mock.calls[0][0].projectId).toBe('p9');
  });

  it('rejects an unresolved project instead of storing an orphan', async () => {
    mockedProject.findOne.mockResolvedValue(null);
    mockedProject.findById.mockResolvedValue(null);

    await expect(trainingService.createTraining('u1', { name: 'T', projectId: 'raw-id' })).rejects.toThrow(
      'Project "raw-id" not found'
    );
  });
});

describe('updateTraining', () => {
  it('rejects malformed ids', async () => {
    await expect(trainingService.updateTraining('nope', 'u1', {})).rejects.toThrow('Invalid training ID format');
  });

  it('404s / 403s appropriately', async () => {
    mockedTraining.findOne.mockResolvedValue(null);
    await expect(trainingService.updateTraining(VALID_ID, 'u1', {})).rejects.toThrow('Training not found');

    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1'));
    mockedCheckAccess.mockResolvedValue(false);
    await expect(trainingService.updateTraining(VALID_ID, 'u1', {})).rejects.toThrow();
  });

  it('applies only the provided fields', async () => {
    const doc = trainingDoc('t1', { description: 'old', tags: ['old'] });
    mockedTraining.findOne.mockResolvedValue(doc);

    await trainingService.updateTraining(VALID_ID, 'u1', {
      name: '  New ',
      status: 'failed',
      tags: 'solo',
      metadata: { k: 1 }
    });

    expect(doc.name).toBe('New');
    expect(doc.status).toBe('failed');
    expect(doc.tags).toEqual(['solo']);
    expect((doc as Record<string, unknown>).metadata).toEqual({ k: 1 });
    expect(doc.description).toBe('old');
    expect(doc.save).toHaveBeenCalled();
  });

  it('updates progress only for inference runs', async () => {
    const doc = trainingDoc('t1', { kind: 'inference' });
    mockedTraining.findOne.mockResolvedValue(doc);
    const progress = { done: 2, total: 10, unit: 'frame' as const };
    await trainingService.updateTraining(VALID_ID, 'u1', { progress });
    expect(doc.progress).toEqual(progress);
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1', { kind: 'training' }));
    await expect(trainingService.updateTraining(VALID_ID, 'u1', { progress })).rejects.toThrow(
      'Progress requires an inference run'
    );
  });
});

describe("telling a run's owner it has finished", () => {
  const finish = async (before: string, after: string, extra: AnyDoc = {}) => {
    vi.mocked(notifyRunFinished).mockClear();
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1', { ownerId: 'u1', status: before, ...extra }));
    await trainingService.updateTraining(VALID_ID, 'u1', { status: after });
  };

  it('does, once, when a run completes or fails', async () => {
    await finish('running', 'completed');
    expect(notifyRunFinished).toHaveBeenCalledWith({
      userId: 'u1',
      trainingId: 't1',
      name: 'Training t1',
      status: 'completed'
    });
    await finish('running', 'failed');
    expect(notifyRunFinished).toHaveBeenCalledWith(expect.objectContaining({ status: 'failed' }));
  });

  it('does not when the status did not change, is not an ending, or the run has no owner', async () => {
    await finish('completed', 'completed');
    expect(notifyRunFinished).not.toHaveBeenCalled();
    await finish('pending', 'running');
    expect(notifyRunFinished).not.toHaveBeenCalled();
    await finish('running', 'completed', { ownerId: undefined });
    expect(notifyRunFinished).not.toHaveBeenCalled();
    // A rename without a status is not news either.
    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1', { ownerId: 'u1', status: 'completed' }));
    await trainingService.updateTraining(VALID_ID, 'u1', { name: 'renamed' });
    expect(notifyRunFinished).not.toHaveBeenCalled();
  });
});

describe('deleteTraining', () => {
  it('rejects malformed ids', async () => {
    await expect(trainingService.deleteTraining('short', 'u1')).rejects.toThrow('Invalid training ID format');
  });

  it('404s / 403s appropriately', async () => {
    mockedTraining.findOne.mockResolvedValue(null);
    await expect(trainingService.deleteTraining(VALID_ID, 'u1')).rejects.toThrow('Training not found');

    mockedTraining.findOne.mockResolvedValue(trainingDoc('t1'));
    mockedCheckAccess.mockResolvedValue(false);
    await expect(trainingService.deleteTraining(VALID_ID, 'u1')).rejects.toThrow();
  });

  it('cascades the soft delete to epochs, what the run recorded without a suite, and comparisons', async () => {
    const doc = trainingDoc('t1');
    mockedTraining.findOne.mockResolvedValue(doc);
    mockedEpoch.updateMany.mockResolvedValue({});
    mockedEvaluation.updateMany.mockResolvedValue({});
    mockedComparison.updateMany.mockResolvedValue({});

    await expect(trainingService.deleteTraining(VALID_ID, 'u1')).resolves.toBe(true);

    expect(doc.deletedAt).toBeInstanceOf(Date);
    // Only live rows take the stamp, so it names exactly what this delete removed.
    expect(mockedEpoch.updateMany).toHaveBeenCalledWith(
      { trainingId: VALID_ID, deletedAt: null },
      { deletedAt: doc.deletedAt }
    );
    // Only what the run recorded without a suite follows it; a result judged on a suite stays where it is.
    expect(mockedEvaluation.updateMany).toHaveBeenCalledWith(
      { suite: { $exists: false }, $or: [{ 'source.trainingId': { $in: [VALID_ID] } }], deletedAt: null },
      { deletedAt: doc.deletedAt }
    );
    expect(mockedComparison.updateMany).toHaveBeenCalledWith(
      { itemIds: VALID_ID, $or: [{ projectId: { $in: ['p1'] } }, { projectId: null, ownerId: 'u1' }] },
      { $pull: { itemIds: VALID_ID }, updatedAt: expect.any(Date) }
    );
  });
});

describe('getDeletedTrainings', () => {
  it("lists my deleted runs where I contribute and anyone's where I manage, most recent first", async () => {
    const chain = mockFindChain([trainingDoc('t1')]);
    mockedTraining.countDocuments.mockResolvedValue(41);
    mockedProject.find.mockReturnValue({ select: vi.fn().mockResolvedValue([{ _id: { toString: () => 'p2' } }]) });

    const result = await trainingService.getDeletedTrainings('u1', { page: 2, limit: 20 });

    const query = {
      deletedAt: { $ne: null },
      $or: [{ projectId: { $in: ['p1'] }, ownerId: 'u1' }, { projectId: { $in: ['p2'] } }]
    };
    expect(mockedTraining.find).toHaveBeenCalledWith(query);
    expect(mockedTraining.countDocuments).toHaveBeenCalledWith(query);
    expect(chain.sort).toHaveBeenCalledWith({ deletedAt: -1 });
    expect(chain.skip).toHaveBeenCalledWith(20);
    expect(result.pagination).toEqual({ page: 2, limit: 20, total: 41, pages: 3 });
  });
});

describe('restoreTraining', () => {
  it('rejects malformed ids and runs that are not deleted', async () => {
    await expect(trainingService.restoreTraining('short', 'u1')).rejects.toThrow('Invalid training ID format');

    mockedTraining.findOne.mockResolvedValue(null);
    await expect(trainingService.restoreTraining(VALID_ID, 'u1')).rejects.toThrow('Deleted training not found');
    expect(mockedTraining.findOne).toHaveBeenCalledWith({ _id: VALID_ID, deletedAt: { $ne: null } });
  });

  it('judges write access as if the run were live, and changes nothing when refused', async () => {
    const doc = trainingDoc('t1', { ownerId: 'owner', deletedAt: new Date('2026-09-01T00:00:00Z') });
    mockedTraining.findOne.mockResolvedValue(doc);
    (assertResourceWrite as Mock).mockRejectedValueOnce(new ForbiddenError());

    await expect(trainingService.restoreTraining(VALID_ID, 'u1')).rejects.toThrow(ForbiddenError);

    expect(assertResourceWrite).toHaveBeenCalledWith({ ownerId: 'owner', projectId: 'p1' }, 'u1');
    expect(doc.save).not.toHaveBeenCalled();
    expect(mockedEpoch.updateMany).not.toHaveBeenCalled();
  });

  it("brings back only the epochs and unranked results carrying that delete's stamp", async () => {
    const stamp = new Date('2026-09-01T00:00:00Z');
    const doc = trainingDoc('t1', { deletedAt: stamp });
    mockedTraining.findOne.mockResolvedValue(doc);
    mockedEpoch.updateMany.mockResolvedValue({});
    mockedEvaluation.updateMany.mockResolvedValue({});

    await expect(trainingService.restoreTraining(VALID_ID, 'u1')).resolves.toBe(doc);

    expect(doc.deletedAt).toBeUndefined();
    expect(doc.save).toHaveBeenCalled();
    expect(mockedEpoch.updateMany).toHaveBeenCalledWith(
      { trainingId: VALID_ID, deletedAt: stamp },
      { $unset: { deletedAt: 1 } }
    );
    expect(mockedEvaluation.updateMany).toHaveBeenCalledWith(
      { suite: { $exists: false }, $or: [{ 'source.trainingId': { $in: [VALID_ID] } }], deletedAt: stamp },
      { $unset: { deletedAt: 1 } }
    );
  });
});

describe('getTrainingStats', () => {
  async function costStats(
    rows: Array<{ _id?: string; totalTime: number; totalTrainings: number }>,
    projects: Array<{ _id: string; costing: { cpuRatePerHour: number; gpuRatePerHour: number; currency: string } }>
  ) {
    mockedVisibleProjects.mockResolvedValue(rows.flatMap((row) => (row._id ? [row._id] : [])));
    mockedTraining.aggregate.mockResolvedValueOnce([
      {
        totals: [
          {
            totalTrainings: rows.reduce((sum, row) => sum + row.totalTrainings, 0),
            totalTime: rows.reduce((sum, row) => sum + row.totalTime, 0),
            totalEpochs: 1,
            avgEpochTime: 1
          }
        ],
        weekly: [],
        perProject: rows
      }
    ]);
    mockedProject.find.mockResolvedValue(projects);
    return trainingService.getTrainingStats('u1', {});
  }

  it('keeps currencies separate and reports partial pricing coverage', async () => {
    const stats = await costStats(
      [
        { _id: 'eur1', totalTime: 3600, totalTrainings: 1 },
        { _id: 'usd', totalTime: 3600, totalTrainings: 2 },
        { _id: 'eur2', totalTime: 7200, totalTrainings: 1 },
        { totalTime: 1800, totalTrainings: 1 }
      ],
      [
        { _id: 'eur1', costing: { cpuRatePerHour: 1, gpuRatePerHour: 9, currency: 'EUR' } },
        { _id: 'usd', costing: { cpuRatePerHour: 20, gpuRatePerHour: 80, currency: 'USD' } },
        { _id: 'eur2', costing: { cpuRatePerHour: 2, gpuRatePerHour: 3, currency: 'EUR' } }
      ]
    );

    expect(stats).not.toHaveProperty('totalCost');
    expect(stats).not.toHaveProperty('totalCpuCost');
    expect(stats).not.toHaveProperty('totalGpuCost');
    expect(stats).not.toHaveProperty('currency');
    expect(stats).toMatchObject({
      costTotalsByCurrency: [
        { currency: 'EUR', totalCpuCost: 5, totalGpuCost: 15, totalCost: 20 },
        { currency: 'USD', totalCpuCost: 20, totalGpuCost: 80, totalCost: 100 }
      ],
      costCoverage: { pricedTrainings: 4, unpricedTrainings: 1, pricedTime: 14400, unpricedTime: 1800 }
    });
  });

  it('keeps single-currency totals and distinguishes free from unpriced training', async () => {
    const stats = await costStats(
      [
        { _id: 'free', totalTime: 3600, totalTrainings: 2 },
        { _id: 'unpriced', totalTime: 7200, totalTrainings: 3 }
      ],
      [{ _id: 'free', costing: { cpuRatePerHour: 0, gpuRatePerHour: 0, currency: 'EUR' } }]
    );

    expect(stats).toMatchObject({
      totalCost: 0,
      totalCpuCost: 0,
      totalGpuCost: 0,
      currency: 'EUR',
      costTotalsByCurrency: [{ currency: 'EUR', totalCpuCost: 0, totalGpuCost: 0, totalCost: 0 }],
      costCoverage: { pricedTrainings: 2, unpricedTrainings: 3, pricedTime: 3600, unpricedTime: 7200 }
    });
  });

  it('reports completely unpriced training without inventing monetary totals', async () => {
    const stats = await costStats([{ totalTime: 3600, totalTrainings: 2 }], []);

    expect(stats).not.toHaveProperty('totalCost');
    expect(stats).toMatchObject({
      costTotalsByCurrency: [],
      costCoverage: { pricedTrainings: 0, unpricedTrainings: 2, pricedTime: 0, unpricedTime: 3600 }
    });
  });

  it('returns zeroed stats when nothing matches', async () => {
    mockedVisibleProjects.mockResolvedValue([]);
    mockedTraining.aggregate.mockResolvedValue([]);

    const stats = await trainingService.getTrainingStats('u1', {});

    expect(stats.totalTrainings).toBe(0);
    expect(stats.filters).toEqual({ status: null, datasetId: null, projectId: null });
  });

  it('scopes unfiltered stats to visible projects', async () => {
    mockedVisibleProjects.mockResolvedValue(['p1']);
    mockedTraining.aggregate
      .mockResolvedValueOnce([
        {
          totals: [{ totalTrainings: 3, totalTime: 100 }],
          weekly: [{ _id: new Date('2026-11-02T00:00:00Z'), trainings: 3, seconds: 7200 }]
        }
      ])
      .mockResolvedValueOnce([]);

    const stats = await trainingService.getTrainingStats('u1', { status: 'completed', tags: ['a', 'b'] });

    const pipeline = mockedTraining.aggregate.mock.calls[0][0];
    expect(pipeline[0].$match).toEqual(
      expect.objectContaining({
        deletedAt: null,
        status: 'completed',
        tags: { $all: ['a', 'b'] },
        projectId: { $in: ['p1'] }
      })
    );
    expect(stats.totalTrainings).toBe(3);
    expect(stats.weekly).toEqual([{ week: new Date('2026-11-02T00:00:00Z'), trainings: 3, hours: 2 }]);
  });

  it('403s when a project filter is not accessible', async () => {
    mockedCheckAccess.mockResolvedValue(false);

    await expect(trainingService.getTrainingStats('u1', { projectId: 'p1' })).rejects.toThrow(
      'Access denied to project'
    );
  });

  it('rejects unknown project filters instead of querying orphan identifiers', async () => {
    mockedProject.findOne.mockResolvedValue(null);
    mockedProject.findById.mockResolvedValue(null);
    await expect(trainingService.getTrainingStats('u1', { projectId: 'raw' })).rejects.toThrow('Project not found');
  });
});

describe('compareTrainings', () => {
  it('rejects more than 30 ids', async () => {
    await expect(trainingService.compareTrainings('u1', Array(31).fill('id'))).rejects.toThrow(
      'Maximum 30 trainings can be compared at once'
    );
  });

  it('drops trainings in projects the caller cannot see', async () => {
    const visible = trainingDoc('t1');
    const hidden = trainingDoc('t2', { projectId: 'private' });
    mockedTraining.find.mockResolvedValue([visible, hidden]);
    mockedCheckAccess.mockImplementation(async function (_u: string, projectId: string) {
      return projectId !== 'private';
    });
    const sort = vi.fn().mockReturnValue(lean([]));
    mockedEpoch.find.mockReturnValue({ select: vi.fn().mockReturnValue({ sort }) });
    mockedAggregated.mockResolvedValue({ comparison: [] });
    const populate = vi.fn().mockResolvedValue([]);
    mockedBenchmark.find.mockReturnValue({ populate });

    const result = await trainingService.compareTrainings('u1', ['t1', 't2']);

    expect(result.comparison).toHaveLength(1);
    expect(result.comparison[0].training.name).toBe('Training t1');
    expect(result.summary.totalTrainings).toBe(1);
  });

  it('computes metrics, keeps only the latest benchmark, and summarizes', async () => {
    const doc = trainingDoc('t1');
    mockedTraining.find.mockResolvedValue([doc]);
    const epochs = [
      { trainingId: { toString: () => 't1' }, epoch: 1, epoch_time: 3600, epoch_uuid: 'e1', results: {}, timestamp: 1 },
      { trainingId: { toString: () => 't1' }, epoch: 2, epoch_time: 7200, epoch_uuid: 'e2', results: {}, timestamp: 2 }
    ];
    const sort = vi.fn().mockReturnValue(lean(epochs));
    mockedEpoch.find.mockReturnValue({ select: vi.fn().mockReturnValue({ sort }) });
    mockedAggregated.mockResolvedValue({
      comparison: [
        {
          training: { _id: { toString: () => 't1' } },
          aggregatedResults: { mIoU: 0.7 },
          testResultsCount: 4
        }
      ]
    });
    const benchmarks = [
      { training_id: { _id: { toString: () => 't1' } }, timestamp: '2026-01-01' },
      { training_id: 't1', timestamp: '2026-02-01' },
      { training_id: null, epoch_uuid: 'e1', timestamp: '2026-03-01' },
      { training_id: null, epoch_uuid: 'unknown', timestamp: '2026-04-01' }
    ];
    const populate = vi.fn().mockResolvedValue(benchmarks);
    mockedBenchmark.find.mockReturnValue({ populate });

    const result = await trainingService.compareTrainings('u1', ['t1']);

    const entry = result.comparison[0];
    expect(entry.metrics.totalEpochs).toBe(2);
    expect(entry.metrics.totalTime).toBe(10800);
    expect(entry.metrics.avgEpochTime).toBe(5400);
    expect(entry.metrics.maxEpochTime).toBe(7200);
    expect(entry.metrics.cost.totalHours).toBe(3);
    // hours are measured either way; money needs the project to have rates
    expect(entry.metrics.cost.totalCost).toBeUndefined();
    expect(entry.lastEpoch?.epoch).toBe(2);
    expect(entry.aggregatedTestResults).toEqual({ mIoU: 0.7 });
    expect(entry.testResultsCount).toBe(4);
    // three benchmarks resolve to t1 (object id, string id, epoch fallback); latest wins
    expect(entry.benchmarks).toHaveLength(1);
    expect(entry.benchmarks[0].timestamp).toBe('2026-03-01');
    expect(result.summary).toEqual({
      totalTrainings: 1,
      trainingsWithEpochs: 1,
      trainingsWithTestResults: 1,
      trainingsWithBenchmarks: 1
    });
  });

  it("gives each run the config the caller can read, scoped to the caller's projects", async () => {
    const readableId = 'b'.repeat(24);
    const hiddenId = 'c'.repeat(24);
    mockedTraining.find.mockResolvedValue([
      trainingDoc('t1', { configId: readableId }),
      trainingDoc('t2', { configId: hiddenId }),
      trainingDoc('t3')
    ]);
    mockedCheckAccess.mockResolvedValue(true);
    const sort = vi.fn().mockReturnValue(lean([]));
    mockedEpoch.find.mockReturnValue({ select: vi.fn().mockReturnValue({ sort }) });
    mockedAggregated.mockResolvedValue({ comparison: [] });
    mockedBenchmark.find.mockReturnValue({ populate: vi.fn().mockResolvedValue([]) });
    mockedVisibleProjects.mockResolvedValue(['p1']);
    const select = vi
      .fn()
      .mockReturnValue(lean([{ _id: { toString: () => readableId }, config_name: 'base', config_data: { lr: 0.01 } }]));
    mockedConfig.find.mockReturnValue({ select });

    const result = await trainingService.compareTrainings('u1', ['t1', 't2', 't3']);

    const filter = mockedConfig.find.mock.calls[0][0];
    expect(filter.$and[0]).toEqual({ _id: { $in: [readableId, hiddenId] } });
    expect(filter.$and[1].$or[0]).toEqual({ projectId: { $in: ['p1'] } });
    expect(result.comparison.map((entry) => entry.config)).toEqual([{ name: 'base', data: { lr: 0.01 } }, null, null]);
  });

  it('does not look configs up when no compared run has one', async () => {
    mockedConfig.find.mockClear();
    mockedTraining.find.mockResolvedValue([trainingDoc('t1')]);
    mockedCheckAccess.mockResolvedValue(true);
    const sort = vi.fn().mockReturnValue(lean([]));
    mockedEpoch.find.mockReturnValue({ select: vi.fn().mockReturnValue({ sort }) });
    mockedAggregated.mockResolvedValue({ comparison: [] });
    mockedBenchmark.find.mockReturnValue({ populate: vi.fn().mockResolvedValue([]) });

    const result = await trainingService.compareTrainings('u1', ['t1']);

    expect(mockedConfig.find).not.toHaveBeenCalled();
    expect(result.comparison[0].config).toBeNull();
  });

  it('handles trainings with no epochs, results, or benchmarks', async () => {
    mockedTraining.find.mockResolvedValue([trainingDoc('t1')]);
    const sort = vi.fn().mockReturnValue(lean([]));
    mockedEpoch.find.mockReturnValue({ select: vi.fn().mockReturnValue({ sort }) });
    mockedAggregated.mockResolvedValue({ comparison: [] });
    const populate = vi.fn().mockResolvedValue([]);
    mockedBenchmark.find.mockReturnValue({ populate });

    const result = await trainingService.compareTrainings(undefined, ['t1']);

    const entry = result.comparison[0];
    expect(entry.metrics.totalEpochs).toBe(0);
    expect(entry.metrics.avgEpochTime).toBe(0);
    expect(entry.metrics.maxEpochTime).toBe(0);
    expect(entry.lastEpoch).toBeNull();
    expect(entry.aggregatedTestResults).toBeNull();
    expect(entry.benchmarks).toEqual([]);
    expect(result.summary.trainingsWithEpochs).toBe(0);
  });
});
