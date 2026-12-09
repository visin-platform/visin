import { vi, type Mock } from 'vitest';
import projectRoutes from '../../routes/projectRoutes';
import { getUserGroups } from '../../clients/projectGroupsClient';
import { identityContextMiddleware } from '../../middleware/requestIdentityContext';
vi.mock('../../clients/projectGroupsClient', async () => {
  const module = await (() => ({ getUserGroups: vi.fn() }))();
  return Object.assign({ default: module }, module);
});
import Epoch from '../../models/Epoch';
import EpochVisualization from '../../models/EpochVisualization';
import Evaluation from '../../models/Evaluation';
import { recordTest, recordTests } from '../fixtures/recordedTest';
import Benchmark from '../../models/Benchmark';
import Comparison from '../../models/Comparison';
import Config from '../../models/Config';
import writeCapabilitiesRoutes from '../../routes/writeCapabilitiesRoutes';
import configRoutes from '../../routes/configRoutes';
import { createServer, type Server } from 'http';
import type { AddressInfo } from 'net';
import { createHmac } from 'crypto';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { apiKeyAuth, errorHandler } from '@visin/backend-core';
import trainingRoutes from '../../routes/trainingRoutes';
import epochRoutes from '../../routes/epochRoutes';
import evaluationRoutes from '../../routes/evaluationRoutes';
import benchmarkRoutes from '../../routes/benchmarkRoutes';
import comparisonRoutes from '../../routes/comparisonRoutes';
import visualizationRoutes from '../../routes/visualizationRoutes';
import Project from '../../models/Project';
import Training from '../../models/Training';
import * as files from '../../clients/fileServiceClient';

vi.mock('../../clients/fileServiceClient', async () => {
  const module = await (async () => ({
    ...(await vi.importActual<typeof import('../../clients/fileServiceClient')>('../../clients/fileServiceClient')),
    getUploadUrl: vi.fn(async function () {
      return { url: 'https://files.invalid/upload', expiresMs: 0 };
    }),
    getSignedUrl: vi.fn(async function () {
      return { signedUrl: 'https://files.invalid/download' };
    }),
    getPhotoSignedUrl: vi.fn(async function () {
      return { signedUrl: 'https://files.invalid/photo' };
    }),
    getMetadata: vi.fn(async function () {
      return { size: 10 };
    }),
    tryDeleteFile: vi.fn(async function () {
      return true;
    })
  }))();
  return Object.assign({ default: module }, module);
});

const OWNER = '000000000000000000000001';
const STRANGER = '000000000000000000000002';
const EDITOR = '000000000000000000000003';

describe('public reads and authorized writes with in-memory MongoDB', () => {
  let mongo: MongoMemoryServer;
  let server: Server;
  let baseUrl: string;
  let projectId: string;
  let trainingId: string;
  let legacyId: string;
  const secret = 'public-write-test-secret';
  const previousSecret = process.env.JWT_SECRET;

  beforeAll(async () => {
    process.env.JWT_SECRET = secret;
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    const app = express();
    app.use(express.json(), identityContextMiddleware);
    app.use('/write-capabilities', writeCapabilitiesRoutes);
    for (const [path, router] of Object.entries({
      projects: projectRoutes,
      configs: configRoutes,
      trainings: trainingRoutes,
      epochs: epochRoutes,
      evaluations: evaluationRoutes,
      benchmarks: benchmarkRoutes,
      comparisons: comparisonRoutes,
      visualizations: visualizationRoutes
    })) {
      app.use(`/${path}`, apiKeyAuth('vision'), router);
    }
    app.use(errorHandler);
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  }, 120_000);

  beforeEach(async () => {
    await mongoose.connection.collection('users').insertMany(
      [OWNER, STRANGER, EDITOR].map((id) => ({
        _id: new mongoose.Types.ObjectId(id),
        email: `${id}@example.test`,
        tokenVersion: 1
      }))
    );
    // Each test token names a session whose id is its user's.
    await mongoose.connection.collection('user_sessions').insertMany(
      (
        await mongoose.connection
          .collection('users')
          .find({}, { projection: { _id: 1 } })
          .toArray()
      ).map(({ _id }) => ({ _id, userId: _id, expiresAt: new Date(Date.now() + 3_600_000) }))
    );
    vi.clearAllMocks();
    vi.mocked(getUserGroups).mockResolvedValue([]);
    vi.mocked(files.getMetadata).mockResolvedValue({ size: 10 } as Awaited<ReturnType<typeof files.getMetadata>>);
    projectId = String(
      (
        await Project.create({
          name: 'Public',
          owner: { kind: 'user', id: OWNER },
          createdBy: OWNER,
          visibility: 'public'
        })
      )._id
    );
    trainingId = String((await Training.create({ name: 'Public run', uuid: 'public-run', projectId }))._id);
    await Epoch.create({
      timestamp: new Date(),
      trainingId,
      training_uuid: 'public-run',
      epoch_uuid: 'public-epoch',
      epoch: 1,
      results: {}
    });
    legacyId = String((await Training.create({ name: 'Legacy run', uuid: 'legacy-run' }))._id);
  });
  afterEach(async () => {
    await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
  });
  afterAll(async () => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
    if (server) await new Promise<void>((resolve) => server.close(() => resolve()));
    try {
      await mongoose.disconnect();
    } finally {
      await mongo?.stop();
    }
  });

  const request = async (path: string, method = 'GET', body?: unknown, userId: string | undefined = OWNER) => {
    const unsigned = [
      { alg: 'HS256', typ: 'JWT' },
      {
        id: userId,
        email: `${userId}@example.test`,
        tokenVersion: 1,
        sid: userId,
        typ: 'session',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 60
      }
    ]
      .map((value) => Buffer.from(JSON.stringify(value)).toString('base64url'))
      .join('.');
    const token = `${unsigned}.${createHmac('sha256', secret).update(unsigned).digest('base64url')}`;
    const response = await fetch(`${baseUrl}/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(userId ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    const text = await response.text();
    return {
      status: response.status,
      body: text ? (JSON.parse(text) as { data: Record<string, unknown> }) : { data: {} }
    };
  };

  it('denies a stranger public training mutation while preserving public reads and owner writes', async () => {
    expect((await request(`trainings/${trainingId}`, 'GET', undefined, STRANGER)).status).toBe(200);
    expect((await request(`trainings/${trainingId}`, 'PUT', { name: 'Attacker' }, STRANGER)).status).toBe(403);
    expect((await request(`trainings/${trainingId}`, 'PUT', { name: 'Owner update' })).status).toBe(200);
  });

  // Every run has a project; one from before that rule is unreachable until the clean-up removes it.
  it('leaves a run without a project unreachable', async () => {
    expect((await request(`trainings/${legacyId}`)).status).toBe(404);
    expect((await request(`trainings/${legacyId}`, 'DELETE')).status).toBe(403);
    expect((await Training.findById(legacyId))?.deletedAt).toBeUndefined();
  });

  const benchmarkBody = {
    timestamp: new Date().toISOString(),
    system_info: { cpu_count: 1, cpu_count_logical: 1, memory_total_gb: 1 },
    results: []
  };
  const epochBody = () => ({ trainingId, training_uuid: 'public-run', epoch: 2, results: {} });

  it('puts every new run in a project, stamps its creator, and accepts no injected owner', async () => {
    expect((await request('trainings', 'POST', { name: 'Nowhere' })).status).toBe(400);
    const unknown = await request('trainings', 'POST', { name: 'Typo', projectId: 'no-such-project' });
    expect(unknown.status).toBe(404);
    expect(JSON.stringify(unknown.body)).toContain('Project \\"no-such-project\\" not found');
    const created = await request('trainings', 'POST', { name: 'Mine', projectId, ownerId: STRANGER });
    expect(created.status).toBe(201);
    const id = String(created.body.data._id);
    expect((await Training.findById(id))?.ownerId).toBe(OWNER);
    expect((await request(`trainings/${id}`, 'PUT', { name: 'Changed', ownerId: STRANGER })).status).toBe(200);
    expect((await request(`trainings/${id}`, 'DELETE', undefined, STRANGER)).status).toBe(403);
    expect((await request(`trainings/${id}`, 'DELETE')).status).toBe(200);
    expect((await request('trainings', 'POST', { name: 'Injected', projectId }, STRANGER)).status).toBe(403);
    expect((await request('trainings', 'POST', { name: 'Anonymous', projectId }, '')).status).toBe(401);
  });

  it('checks epoch normal/upload/update and every batch parent before writing', async () => {
    const epoch = await Epoch.findOne({ epoch_uuid: 'public-epoch' });
    // A number each: without an epoch_uuid, the same epoch twice is a duplicate.
    for (const [index, path] of ['epochs', 'epochs/upload'].entries()) {
      const body = { ...epochBody(), epoch: 2 + index };
      expect((await request(path, 'POST', body, STRANGER)).status).toBe(403);
      expect((await request(path, 'POST', body)).status).toBe(201);
    }
    expect((await request(`epochs/${epoch!._id}`, 'PUT', { results: { changed: true } }, STRANGER)).status).toBe(403);
    expect((await request(`epochs/${epoch!._id}`, 'PUT', { results: { changed: true } })).status).toBe(200);
    const count = await Epoch.countDocuments();
    expect(
      (await request('epochs/batch', 'POST', { epochs: [epochBody(), { ...epochBody(), trainingId: legacyId }] }))
        .status
    ).toBe(403);
    expect(await Epoch.countDocuments()).toBe(count);
    expect((await request('epochs/batch', 'POST', { epochs: [epochBody()] })).status).toBe(201);
    await Training.updateOne({ _id: trainingId }, { deletedAt: new Date() });
    expect((await request('epochs', 'POST', epochBody())).status).toBe(403);
  });

  it('records a test only against an epoch the caller may write to, and an unknown epoch reads like one they may not', async () => {
    const body = { source: { epochUuid: 'public-epoch', epoch: 1 }, results: { day: { overall: { score: 1 } } } };
    // The project is the epoch's. A stranger can read a public project but not add to it; an epoch nobody knows
    // answers as a project the caller cannot read does.
    expect((await request('evaluations', 'POST', { ...body, uuid: 't1' }, STRANGER)).status).toBe(403);
    expect(
      (await request('evaluations', 'POST', { ...body, uuid: 't2', source: { epochUuid: 'missing', epoch: 1 } })).status
    ).toBe(404);
    const created = await request('evaluations', 'POST', { ...body, uuid: 't3' });
    expect(created.status).toBe(201);
    const id = String(created.body.data._id);
    const stored = await Evaluation.findById(id);
    expect(stored).toMatchObject({ projectId, source: { epochUuid: 'public-epoch', epoch: 1 } });
    // Anyone may read a public project's tests; only its people change them. A test can be trashed and restored, not edited.
    expect((await request(`evaluations/${id}`, 'GET', undefined, STRANGER)).status).toBe(200);
    expect((await request(`evaluations/${id}`, 'DELETE', undefined, STRANGER)).status).toBe(403);
    expect((await request(`evaluations/${id}`, 'DELETE')).status).toBe(200);
    expect((await request(`evaluations/${id}`, 'GET', undefined, STRANGER)).status).toBe(404);
    expect((await request(`evaluations/${id}/restore`, 'POST')).status).toBe(200);
  });

  it('protects project benchmarks and refuses standalone writes including stale and conflicting parent references', async () => {
    for (const path of ['benchmarks', 'benchmarks/upload']) {
      expect((await request(path, 'POST', { ...benchmarkBody, training_uuid: 'public-run' }, STRANGER)).status).toBe(
        403
      );
      expect((await request(path, 'POST', { ...benchmarkBody, training_uuid: 'missing' })).status).toBe(403);
      expect((await request(path, 'POST', { ...benchmarkBody, epoch_uuid: 'public-epoch' })).status).toBe(201);
    }
    const linked = await Benchmark.findOne();
    expect(linked?.training_id?.toString()).toBe(trainingId);
    expect((await request(`benchmarks/${linked!._id}`, 'PUT', { training_uuid: 'legacy-run' })).status).toBe(403);
    expect((await request(`benchmarks/${linked!._id}`, 'DELETE', undefined, STRANGER)).status).toBe(403);
    expect((await request(`benchmarks/${linked!._id}`, 'PUT', { epoch: 3 })).status).toBe(200);
    const standalone = await request('benchmarks', 'POST', benchmarkBody);
    expect(standalone.status).toBe(403);
    const legacy = await Benchmark.create(benchmarkBody);
    expect((await request(`benchmarks/${legacy._id}`, 'DELETE')).status).toBe(403);
    const orphan = await Benchmark.create({ ...benchmarkBody, ownerId: OWNER, training_uuid: 'missing' });
    expect((await request(`benchmarks/${orphan._id}`, 'DELETE')).status).toBe(403);
    const own = await Training.create({ name: 'Other', uuid: 'other', ownerId: OWNER });
    await Epoch.create({
      timestamp: new Date(),
      trainingId: own._id.toString(),
      training_uuid: 'other',
      epoch_uuid: 'other-epoch',
      epoch: 1,
      results: {}
    });
    expect(
      (
        await request('benchmarks', 'POST', {
          ...benchmarkBody,
          training_uuid: 'public-run',
          epoch_uuid: 'other-epoch'
        })
      ).status
    ).toBe(403);
  });

  it('protects comparisons and leaves another owner’s comparison intact on training deletion', async () => {
    const body = { name: 'Comparison', type: 'trainings', itemIds: [trainingId] };
    expect((await request('comparisons', 'POST', { ...body, projectId }, STRANGER)).status).toBe(403);
    const mine = await request('comparisons', 'POST', body);
    const theirs = await request('comparisons', 'POST', body, STRANGER);
    expect(mine.status).toBe(201);
    expect(theirs.status).toBe(201);
    expect((await request(`comparisons/${mine.body.data._id}`, 'PUT', { name: 'Hijack' }, STRANGER)).status).toBe(403);
    expect((await request(`comparisons/${mine.body.data._id}`, 'DELETE', undefined, STRANGER)).status).toBe(403);
    expect((await request(`comparisons/${mine.body.data._id}`, 'PUT', { name: 'Updated' })).status).toBe(200);
    expect((await request(`trainings/${trainingId}`, 'DELETE')).status).toBe(200);
    expect((await Comparison.findById(theirs.body.data._id))?.itemIds).toEqual([trainingId]);
    expect((await Comparison.findById(mine.body.data._id))?.itemIds).toEqual([]);
    expect((await request(`comparisons/${mine.body.data._id}`, 'DELETE')).status).toBe(200);
  });

  it('protects visualization upload/create/delete and verifies issued files', async () => {
    const body = { epoch_uuid: 'public-epoch', filename: 'plot.png', type: 'plot', mimetype: 'image/png' };
    expect((await request('visualizations/upload-url', 'POST', body, STRANGER)).status).toBe(403);
    const issued = await request('visualizations/upload-url', 'POST', body);
    expect(issued.status).toBe(200);
    const create = { ...body, ...issued.body.data, size: 10 };
    expect((await request('visualizations', 'POST', create, STRANGER)).status).toBe(403);
    expect((await request('visualizations', 'POST', { ...create, fileId: 'foreign.png' })).status).toBe(403);
    expect((await request('visualizations', 'POST', create)).status).toBe(201);
    const uuid = String(issued.body.data.visualization_uuid);
    expect((await request(`visualizations/${uuid}`, 'GET', undefined, '')).status).toBe(200);
    expect((await request(`visualizations/${uuid}`, 'DELETE', undefined, STRANGER)).status).toBe(403);
    expect((await request(`visualizations/${uuid}`, 'DELETE')).status).toBe(200);
  });

  it('stamps library creators', async () => {
    expect((await request('configs', 'POST', { summary: 'Config', config_data: {} })).status).toBe(400);
    expect(
      (await request('configs', 'POST', { summary: 'Config', config_data: {}, projectId: 'no-such-project' })).status
    ).toBe(404);
    expect((await request('configs', 'POST', { summary: 'Config', config_data: {}, projectId }, STRANGER)).status).toBe(
      403
    );
    expect((await request('configs', 'POST', { summary: 'Config', config_data: {}, projectId })).status).toBe(201);
    expect(await Config.findOne()).toMatchObject({ ownerId: OWNER, projectId });
  });

  it('returns current browser write capabilities without granting legacy or unrelated access', async () => {
    const ids = [trainingId, legacyId, new mongoose.Types.ObjectId().toString()].join(',');
    const url = `write-capabilities?kind=training&ids=${ids}`;
    expect((await request(url)).body.data).toEqual({
      [trainingId]: true,
      [legacyId]: false,
      [ids.split(',')[2]]: false
    });
    expect((await request(url, 'GET', undefined, STRANGER)).body.data[trainingId]).toBe(false);
    expect((await request(url, 'GET', undefined, '')).body.data[trainingId]).toBe(false);
    expect((await request('write-capabilities?kind=training&ids=invalid')).status).toBe(400);
    await Project.updateOne({ _id: projectId }, { owner: { kind: 'user', id: STRANGER }, createdBy: STRANGER });
    expect((await request(url)).body.data[trainingId]).toBe(false);
    expect((await request(`trainings/${trainingId}`, 'PUT', { name: 'No longer owner' })).status).toBe(403);
  });

  it('reports each resource capability from its live parent or creator and fails closed on lookup errors', async () => {
    const missing = new mongoose.Types.ObjectId().toString();
    const comparison = await Comparison.create({
      uuid: 'cap-comparison',
      name: 'Comparison',
      type: 'trainings',
      itemIds: [],
      projectId
    });
    const benchmark = await Benchmark.create({ ...benchmarkBody, training_id: trainingId });
    const test = await recordTest({
      projectId,
      ownerId: OWNER,
      test_uuid: 'cap-test',
      trainingId,
      epoch_uuid: 'public-epoch',
      epoch: 1,
      timestamp: new Date(),
      test_results: { day: { overall: { score: 1 } } }
    });
    for (const [kind, id] of [
      ['project', projectId],
      ['comparison', comparison._id],
      ['benchmark', benchmark._id],
      ['evaluation', test._id]
    ]) {
      const path = `write-capabilities?kind=${kind}&ids=${id},${missing}`;
      expect((await request(path)).body.data).toEqual({ [String(id)]: true, [missing]: false });
      expect((await request(path, 'GET', undefined, STRANGER)).body.data).toEqual({
        [String(id)]: false,
        [missing]: false
      });
      expect((await request(path, 'GET', undefined, '')).body.data).toEqual({ [String(id)]: false, [missing]: false });
    }
    await Evaluation.updateOne({ _id: test._id }, { deletedAt: new Date() });
    expect((await request(`write-capabilities?kind=evaluation&ids=${test._id}`)).body.data[String(test._id)]).toBe(
      false
    );
    await Training.updateOne({ _id: trainingId }, { deletedAt: new Date() });
    const groupId = new mongoose.Types.ObjectId().toString();
    await Project.updateOne({ _id: projectId }, { editorGroupIds: [groupId] });
    vi.mocked(getUserGroups).mockRejectedValueOnce(new Error('Membership lookup failed'));
    expect((await request(`write-capabilities?kind=project&ids=${projectId}`, 'GET', undefined, EDITOR)).status).toBe(
      500
    );
    vi.mocked(getUserGroups).mockResolvedValue([{ id: groupId, name: 'Researchers', role: 'member' }]);
    expect((await request('write-capabilities/groups')).body.data).toEqual([
      { id: groupId, name: 'Researchers', role: 'member' }
    ]);
    expect((await request('write-capabilities/groups', 'GET', undefined, '')).status).toBe(401);
  });

  it('lets assigned group members read private projects and create and modify all their trainings', async () => {
    const groupId = new mongoose.Types.ObjectId().toString();
    const members = new Set([OWNER, EDITOR]);
    vi.mocked(getUserGroups).mockImplementation(async function (userId) {
      return userId && members.has(userId) ? [{ id: groupId, name: 'Researchers', role: 'member' }] : [];
    });
    const project = await request('projects', 'POST', {
      name: 'Team project',
      visibility: 'private',
      editorGroupIds: [groupId]
    });
    expect(project.status).toBe(201);
    const teamId = String(project.body.data._id);
    expect((await request(`projects/${teamId}`, 'GET', undefined, EDITOR)).status).toBe(200);
    expect((await request(`projects/${teamId}`, 'GET', undefined, STRANGER)).status).toBe(404);
    const created = await request('trainings', 'POST', { name: 'Team run', projectId: teamId }, EDITOR);
    expect(created.status).toBe(201);
    const id = String(created.body.data._id);
    expect((await request(`trainings/${id}`, 'PUT', { name: 'Edited by teammate' }, EDITOR)).status).toBe(200);
    const epoch = await request(
      'epochs',
      'POST',
      {
        trainingId: id,
        training_uuid: String(created.body.data.uuid),
        epoch_uuid: 'team-epoch',
        epoch: 1,
        results: {}
      },
      EDITOR
    );
    expect(epoch.status).toBe(201);
    expect(
      (await request('evaluations', 'POST', { source: { epochUuid: 'team-epoch', epoch: 1 }, results: {} }, EDITOR))
        .status
    ).toBe(201);
    expect((await request('benchmarks', 'POST', { ...benchmarkBody, epoch_uuid: 'team-epoch' }, EDITOR)).status).toBe(
      201
    );
    expect(
      (
        await request(
          'comparisons',
          'POST',
          { name: 'Team comparison', type: 'trainings', itemIds: [id], projectId: teamId },
          EDITOR
        )
      ).status
    ).toBe(201);
    const list = await request('trainings', 'GET', undefined, EDITOR);
    expect(JSON.stringify(list.body)).toContain(id);
    expect((await request(`write-capabilities?kind=training&ids=${id}`, 'GET', undefined, EDITOR)).body.data[id]).toBe(
      true
    );
    // Editing data does not confer project administration or permission grants.
    expect((await request(`projects/${teamId}`, 'PUT', { editorGroupIds: [] }, EDITOR)).status).toBe(403);
    expect((await request(`projects/${teamId}`, 'DELETE', undefined, EDITOR)).status).toBe(403);
    members.delete(EDITOR);
    expect((await request(`trainings/${id}`, 'PUT', { name: 'Removed member' }, EDITOR)).status).toBe(403);
    expect((await request(`trainings/${id}`, 'GET', undefined, EDITOR)).status).toBe(404);
    members.add(EDITOR);
    expect((await request(`trainings/${id}`, 'DELETE', undefined, EDITOR)).status).toBe(200);
  });

  it('allows the owner to add and remove groups but rejects arbitrary group IDs and membership failures', async () => {
    const groupId = new mongoose.Types.ObjectId().toString();
    vi.mocked(getUserGroups).mockImplementation(async function (userId) {
      return [OWNER, EDITOR].includes(userId || '') ? [{ id: groupId, name: 'Researchers', role: 'member' }] : [];
    });
    expect(
      (await request(`projects/${projectId}`, 'PUT', { editorGroupIds: [new mongoose.Types.ObjectId().toString()] }))
        .status
    ).toBe(403);
    expect((await request(`projects/${projectId}`, 'PUT', { editorGroupIds: [groupId] })).status).toBe(200);
    const own = String((await request('trainings', 'POST', { name: 'Editor run', projectId }, EDITOR)).body.data._id);
    expect((await request(`trainings/${own}`, 'PUT', { name: 'Team edited' }, EDITOR)).status).toBe(200);
    // An editor group contributes: its members change their own runs, not the owner's.
    expect((await request(`trainings/${trainingId}`, 'PUT', { name: 'Not theirs' }, EDITOR)).status).toBe(403);
    vi.mocked(getUserGroups).mockRejectedValueOnce(new Error('Membership service unavailable'));
    expect((await request(`trainings/${own}`, 'PUT', { name: 'No verified membership' }, EDITOR)).status).toBe(500);
    expect((await Training.findById(own))?.name).toBe('Team edited');
    expect((await request(`projects/${projectId}`, 'PUT', { editorGroupIds: [] })).status).toBe(200);
    expect((await request(`trainings/${own}`, 'PUT', { name: 'Group removed' }, EDITOR)).status).toBe(403);
  });

  describe('read privacy regressions', () => {
    async function privateResults() {
      const project = await Project.create({
        name: 'Secret',
        owner: { kind: 'user', id: OWNER },
        createdBy: OWNER,
        visibility: 'private',
        editorGroupIds: ['a'.repeat(24)]
      });
      const training = await Training.create({
        name: 'Secret run',
        uuid: 'secret-run',
        projectId: String(project._id)
      });
      await Epoch.create({
        timestamp: new Date(),
        trainingId: String(training._id),
        training_uuid: training.uuid,
        epoch_uuid: 'secret-epoch',
        epoch: 73,
        results: {}
      });
      const result = await recordTest({
        epoch: 73,
        epoch_uuid: 'secret-epoch',
        trainingId: String(training._id),
        projectId: String(project._id),
        test_uuid: 'secret-test',
        timestamp: new Date(),
        test_results: { secret: { object: { iou: 1 } } }
      });
      await EpochVisualization.create({
        epoch_uuid: 'secret-epoch',
        visualization_uuid: 'secret-viz',
        filename: 'secret.png',
        type: 'secret-type',
        fileId: 'secret-file'
      });
      const benchmark = await Benchmark.create({
        ...benchmarkBody,
        training_id: training._id,
        training_uuid: training.uuid
      });
      return { training, result, benchmark };
    }
    it.each(['', STRANGER])('does not expose private results through epoch filters (%s)', async (actor) => {
      await privateResults();
      for (const query of [
        'epoch=73',
        'epochUuids=secret-epoch',
        `projectId=${projectId}&epochUuids=secret-epoch`,
        'trainingUuid=public-run&epochUuids=secret-epoch',
        'trainingUuid=secret-run'
      ]) {
        const response = await request(`evaluations?${query}&page=1&limit=1`, 'GET', undefined, actor);
        expect(response.status).toBe(200);
        expect(JSON.stringify(response.body)).not.toContain('secret-test');
      }
      expect(JSON.stringify((await request('visualizations/types', 'GET', undefined, actor)).body)).not.toContain(
        'secret-type'
      );
      expect(JSON.stringify((await request('evaluations?epoch=73', 'GET', undefined, OWNER)).body)).toContain(
        'secret-test'
      );
    });
    it("shows a public project's tests to anyone, without who recorded them, and a private project's only to its people", async () => {
      await privateResults();
      await recordTest({
        projectId,
        trainingId,
        ownerId: OWNER,
        epoch: 1,
        epoch_uuid: 'public-epoch',
        test_uuid: 'public-test',
        test_results: {}
      });
      for (const actor of ['', OWNER, STRANGER]) {
        const response = await request('evaluations?epochUuids=public-epoch', 'GET', undefined, actor);
        expect(response.status).toBe(200);
        expect(JSON.stringify(response.body)).toContain('public-test');
        expect(JSON.stringify(response.body).includes(OWNER)).toBe(actor === OWNER);
      }
      expect(JSON.stringify((await request('evaluations?epochUuids=secret-epoch')).body)).toContain('secret-test');
      expect(
        JSON.stringify((await request('evaluations?epochUuids=secret-epoch', 'GET', undefined, STRANGER)).body)
      ).not.toContain('secret-test');
      vi.mocked(getUserGroups).mockImplementation(async function (userId) {
        return userId === EDITOR ? [{ id: 'a'.repeat(24), name: 'Editors', role: 'member' }] : [];
      });
      expect(JSON.stringify((await request('evaluations?epoch=73', 'GET', undefined, EDITOR)).body)).toContain(
        'secret-test'
      );
      vi.mocked(getUserGroups).mockResolvedValue([]);
      expect(JSON.stringify((await request('evaluations?epoch=73', 'GET', undefined, EDITOR)).body)).not.toContain(
        'secret-test'
      );
    });
    it("shows a public project's tests but not its unpublished results on a suite", async () => {
      await recordTest({
        projectId,
        trainingId,
        epoch: 1,
        epoch_uuid: 'public-epoch',
        test_uuid: 'plain-test',
        test_results: {}
      });
      const ranked = await recordTest({
        projectId,
        trainingId,
        epoch: 1,
        epoch_uuid: 'public-epoch',
        test_uuid: 'ranked-test',
        test_results: {},
        suite: { id: 's', slug: 'road-test', version: 1, digest: 'd' }
      });
      const seen = JSON.stringify(
        (await request('evaluations?epochUuids=public-epoch', 'GET', undefined, STRANGER)).body
      );
      expect(seen).toContain('plain-test');
      expect(seen).not.toContain('ranked-test');
      expect((await request(`evaluations/${ranked._id}`, 'GET', undefined, STRANGER)).status).toBe(404);
      expect((await request(`evaluations/${ranked._id}`, 'DELETE', undefined, STRANGER)).status).toBe(404);
      expect((await request(`evaluations/${ranked._id}/publish`, 'POST', undefined, STRANGER)).status).toBe(404);
    });
    it('intersects filters and counts all matching authorized results across pages', async () => {
      await privateResults();
      await recordTests(
        [1, 2, 3].map((i) => ({
          epoch: 1,
          epoch_uuid: 'public-epoch',
          trainingId,
          projectId,
          test_uuid: `public-test-${i}`,
          timestamp: new Date(),
          test_results: {}
        }))
      );
      const response = await request('evaluations?epoch=1&page=2&limit=1');
      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({ data: { pagination: { total: 3, pages: 3 } } });
      expect(
        JSON.stringify((await request(`evaluations?projectId=${projectId}&epochUuids=secret-epoch`)).body)
      ).not.toContain('secret-test');
    });
    it.each(['soft-delete', 'missing'] as const)(
      'denies result, benchmark and file reads with a %s parent',
      async (action) => {
        const { training, result, benchmark } = await privateResults();
        if (action === 'soft-delete') await Training.updateOne({ _id: training._id }, { deletedAt: new Date() });
        else await Training.deleteOne({ _id: training._id });
        for (const path of [
          'visualizations/training/secret-run?includeUrls=true',
          'visualizations/types?training_uuid=secret-run',
          'visualizations/secret-viz',
          'visualizations/epoch/secret-epoch',
          'benchmarks?training_uuid=secret-run',
          'benchmarks/stats?training_uuid=secret-run',
          `benchmarks/${benchmark._id}`,
          `evaluations/${result._id}`
        ]) {
          const response = await request(path, 'GET', undefined, STRANGER);
          expect([403, 404]).toContain(response.status);
        }
        expect(files.getSignedUrl).not.toHaveBeenCalled();
      }
    );
    it('excludes standalone benchmarks and orphan references from public lists and stats', async () => {
      await Benchmark.create(benchmarkBody);
      await Benchmark.create({ ...benchmarkBody, training_uuid: 'deleted-run' });
      const response = await request('benchmarks', 'GET', undefined, '');
      expect(response.status).toBe(200);
      expect(JSON.stringify(response.body)).not.toContain('deleted-run');
      expect(response.body).toMatchObject({ data: { pagination: { total: 0 } } });
      expect((await request('benchmarks/stats', 'GET', undefined, '')).body).toMatchObject({
        data: { totalBenchmarks: 0 }
      });
    });
  });
  describe('epoch lifecycle privacy', () => {
    it.each(['epoch-deleted', 'parent-deleted', 'parent-missing'])(
      'denies direct ID and UUID access when %s',
      async (state) => {
        const epoch = await Epoch.findOne({ epoch_uuid: 'public-epoch' });
        await Epoch.updateOne({ _id: epoch!._id }, { results: { secret: 'removed-result-marker' } });
        if (state === 'epoch-deleted') await Epoch.updateOne({ _id: epoch!._id }, { deletedAt: new Date() });
        if (state === 'parent-deleted') await Training.updateOne({ _id: trainingId }, { deletedAt: new Date() });
        if (state === 'parent-missing') {
          await Project.updateOne({ _id: projectId }, { visibility: 'private' });
          expect((await request(`epochs/${epoch!._id}`, 'GET', undefined, '')).status).toBe(403);
          await Training.deleteOne({ _id: trainingId });
        }
        for (const actor of ['', STRANGER, OWNER]) {
          for (const path of [`epochs/${epoch!._id}`, 'epochs/uuid/public-epoch']) {
            const response = await request(path, 'GET', undefined, actor);
            expect(response.status).toBe(state === 'epoch-deleted' ? 404 : 403);
            expect(JSON.stringify(response.body)).not.toContain('removed-result-marker');
          }
        }
      }
    );

    it('excludes deleted epochs from list pages and their counts', async () => {
      await Epoch.updateOne({ epoch_uuid: 'public-epoch' }, { deletedAt: new Date() });
      await Epoch.create(
        [2, 3].map((epoch) => ({
          trainingId,
          training_uuid: 'public-run',
          epoch_uuid: `live-${epoch}`,
          epoch,
          timestamp: new Date(),
          results: {}
        }))
      );
      const all = await request(`epochs/training/${trainingId}`, 'GET', undefined, '');
      expect(all.body.data).toMatchObject({
        total: 2,
        epochs: [expect.objectContaining({ epoch_uuid: 'live-2' }), expect.objectContaining({ epoch_uuid: 'live-3' })]
      });
      const page = await request(`epochs/training/${trainingId}?page=2&limit=1`, 'GET', undefined, STRANGER);
      expect(page.body.data).toMatchObject({
        epochs: [expect.objectContaining({ epoch_uuid: 'live-3' })],
        pagination: { total: 2, pages: 2, page: 2, limit: 1 }
      });
    });

    it('denies list access after parent deletion even before child cleanup', async () => {
      await Training.updateOne({ _id: trainingId }, { deletedAt: new Date() });
      for (const actor of ['', OWNER]) {
        expect((await request(`epochs/training/${trainingId}`, 'GET', undefined, actor)).status).toBe(403);
        expect((await request(`epochs/training/${trainingId}?page=1&limit=10`, 'GET', undefined, actor)).status).toBe(
          403
        );
      }
      await Training.deleteOne({ _id: trainingId });
      expect((await request(`epochs/training/${trainingId}`)).status).toBe(404);
    });

    it('preserves public and authorized private epoch reads', async () => {
      const epoch = await Epoch.findOne({ epoch_uuid: 'public-epoch' });
      const read = (actor: string) => request(`epochs/${epoch!._id}`, 'GET', undefined, actor);
      expect((await read('')).status).toBe(200);
      await Project.updateOne({ _id: projectId }, { visibility: 'private', editorGroupIds: ['editors'] });
      (getUserGroups as Mock).mockImplementation(async function (actor) {
        return actor === EDITOR ? [{ id: 'editors', role: 'member' }] : [];
      });
      expect((await read(OWNER)).status).toBe(200);
      expect((await read(EDITOR)).status).toBe(200);
      expect((await read(STRANGER)).status).toBe(403);
      expect((await read('')).status).toBe(403);
      // A run without a project is nobody's to read.
      await Training.updateOne({ _id: trainingId }, { $unset: { projectId: 1 } });
      expect((await read(OWNER)).status).toBe(403);
    });

    it('rejects updates to tombstoned epochs without changing their results', async () => {
      const epoch = await Epoch.findOneAndUpdate(
        { epoch_uuid: 'public-epoch' },
        { deletedAt: new Date(), results: { preserved: true } },
        { returnDocument: 'after' }
      );
      expect((await request(`epochs/${epoch!._id}`, 'PUT', { results: { overwritten: true } })).status).toBe(404);
      expect((await Epoch.findById(epoch!._id))!.results).toEqual({ preserved: true });
    });

    it('keeps deleted UUIDs reserved and rejects deleted parents across upload/batch paths', async () => {
      await Epoch.updateOne({ epoch_uuid: 'public-epoch' }, { deletedAt: new Date() });
      const body = { trainingId, training_uuid: 'public-run', epoch_uuid: 'public-epoch', epoch: 2, results: {} };
      expect((await request('epochs/upload', 'POST', body)).status).toBe(409);
      await Training.updateOne({ _id: trainingId }, { deletedAt: new Date() });
      expect(
        (await request('epochs/upload', 'POST', { training_uuid: 'public-run', epoch: 2, results: {} })).status
      ).toBe(403);
      await Training.updateOne({ _id: legacyId }, { ownerId: OWNER });
      expect(
        (
          await request('epochs/batch', 'POST', {
            epochs: [
              { ...body, trainingId: legacyId, epoch_uuid: 'would-be-live' },
              { ...body, epoch_uuid: 'would-be-deleted' }
            ]
          })
        ).status
      ).toBe(403);
      expect(await Epoch.countDocuments()).toBe(1);
    });
  });

  it('stops a revoked session from reading private projects or writing public work', async () => {
    await Project.updateOne({ _id: projectId }, { visibility: 'private' });
    expect((await request(`trainings/${trainingId}`)).status).toBe(200);
    await mongoose.connection
      .collection('users')
      .updateOne({ _id: new mongoose.Types.ObjectId(OWNER) }, { $inc: { tokenVersion: 1 } });
    expect((await request(`trainings/${trainingId}`)).status).toBe(404);
    expect((await request(`trainings/${trainingId}`, 'PUT', { name: 'Revoked write' })).status).toBe(401);
    await Project.updateOne({ _id: projectId }, { visibility: 'public' });
    expect((await request(`trainings/${trainingId}`)).status).toBe(200);
  });
});
