import { vi } from 'vitest';
vi.mock('../../clients/projectServiceClient', async () => {
  const module = await (() => ({
    projectDatasetOwner: vi.fn(async function () {
      return { kind: 'user', id: '000000000000000000000001' };
    })
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../clients/fileServiceClient', async () => {
  const module = await (async () =>
    (await vi.importActual<typeof import('../fixtures/fileStore')>('../fixtures/fileStore')).fileStore.client)();
  return Object.assign({ default: module }, module);
});
vi.mock('../../clients/hubClient', async () => {
  const module = await (() => ({ fetchDatasetInfo: vi.fn() }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../clients/ownerIdentityClient', async () => {
  const module = await (() => ({
    lookupOwnerIdentities: vi.fn(async function () {
      return new Map();
    })
  }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../clients/groupServiceClient', async () => {
  const module = await (() => ({ checkMembership: vi.fn(), getMyGroups: vi.fn() }))();
  return Object.assign({ default: module }, module);
});
vi.mock('../../queue/importQueue', async () => {
  const module = await (() => ({
    enqueueImport: vi.fn(),
    enqueueScan: vi.fn(),
    enqueueDelete: vi.fn(),
    enqueueRemoveGroup: vi.fn(),
    removeQueuedImport: vi.fn()
  }))();
  return Object.assign({ default: module }, module);
});

import { createApiKey } from '@visin/backend-core';
import { projectDatasetOwner } from '../../clients/projectServiceClient';
import { lookupOwnerIdentities } from '../../clients/ownerIdentityClient';
import { Dataset } from '../../models/Dataset';
import {
  ADMIN,
  GROUP,
  GROUP_OWNER,
  MEMBER,
  OWNER,
  STRANGER,
  baseUrl,
  call,
  createDataset,
  groupDataset,
  roles,
  useDatasetApi,
  type Body
} from '../fixtures/datasetApi';

useDatasetApi();

describe('finding a dataset by its words', () => {
  it('matches the name or the description, and only among what the person may read', async () => {
    await createDataset({ name: 'KITTI', description: 'Road scenes from a driving car', visibility: 'public' });
    await createDataset({ name: 'Birds', description: 'Feathers', visibility: 'public' });
    await createDataset({ name: 'Secret roads', description: 'Private driving footage' });
    const teamId = await groupDataset('Team driving');

    const found = async (search: string, user?: string) =>
      (
        (await call(`/api/datasets?search=${encodeURIComponent(search)}`, { user })).body.data.datasets as {
          name: string;
        }[]
      )
        .map((row) => row.name)
        .sort();
    // A word only the description has, and a part of a name.
    expect(await found('driving', STRANGER)).toEqual(['KITTI']);
    expect(await found('kit', STRANGER)).toEqual(['KITTI']);
    expect(await found('feathers')).toEqual(['Birds']);
    // Their own private one, and the group's for a member; never another person's private one.
    expect(await found('driving', OWNER)).toEqual(['KITTI', 'Secret roads']);
    expect(await found('driving', MEMBER)).toEqual(['KITTI', 'Team driving']);
    // Not a pattern: a regular expression typed into the box is only text.
    expect(await found('.*', STRANGER)).toEqual([]);
    expect(await found('submarine', OWNER)).toEqual([]);
    const terms = (values: unknown, user = STRANGER) =>
      call(`/api/datasets?searchTerms=${encodeURIComponent(JSON.stringify(values))}`, { user });
    expect(
      (await terms(['kit', 'feathers'])).body.data.datasets.map((row: { name: string }) => row.name).sort()
    ).toEqual(['Birds', 'KITTI']);
    expect((await terms(['driving', '.*'])).body.data.datasets.map((row: { name: string }) => row.name)).toEqual([
      'KITTI'
    ]);
    expect((await terms([])).status).toBe(400);
    expect((await terms(['x', 'y', 'z', 'a', 'b', 'c', 'd'])).status).toBe(400);
    expect(teamId).toBeTruthy();
  });
});

describe('who can see a dataset', () => {
  it('shows a public one to everyone, a private one to its owner, and a group one to its members only', async () => {
    await createDataset();
    await createDataset({ name: 'Mine only' });
    const teamId = await groupDataset();

    const names = async (user?: string, query = '') =>
      ((await call(`/api/datasets${query}`, { user })).body.data.datasets as { name: string }[])
        .map((row) => row.name)
        .sort();
    expect(await names()).toEqual(['Public set']);
    expect(await names(STRANGER)).toEqual(['Public set']);
    expect(await names(OWNER)).toEqual(['Mine only', 'Public set']);
    expect(await names(MEMBER)).toEqual(['Public set', 'Team set']);
    expect(await names(OWNER, '?owner=me')).toEqual(['Mine only', 'Public set']);
    // Explore asks for public ones only, so a member's own private datasets do not mix in.
    expect(await names(OWNER, '?visibility=public')).toEqual(['Public set']);
    expect(await names(MEMBER, '?visibility=public')).toEqual(['Public set']);
    expect((await call('/api/datasets?visibility=private', { user: OWNER })).status).toBe(400);
    // An anonymous visitor owns nothing, even among public datasets.
    expect(await names(undefined, '?owner=me')).toEqual([]);
    expect(await names(MEMBER, `?owner=${GROUP}`)).toEqual(['Team set']);
    expect((await call('/api/datasets?search=team', { user: MEMBER })).body.data.pagination.total).toBe(1);

    expect((await call(`/api/datasets/${teamId}`)).status).toBe(401);
    expect((await call(`/api/datasets/${teamId}`, { user: STRANGER })).status).toBe(403);
    expect((await call(`/api/datasets/${teamId}`, { user: ADMIN })).body.data).toMatchObject({
      owner: { kind: 'group', id: GROUP, name: 'Team' },
      createdBy: MEMBER,
      visibility: 'private',
      permissions: { read: true, contribute: true, manage: true, own: false }
    });
    expect((await call('/api/datasets/not-an-id')).status).toBe(404);

    // One the old service made after the owner migration ran: out of sight until it has an owner.
    const unowned = (
      await Dataset.collection.insertOne({
        name: 'Unowned',
        ownerId: OWNER,
        visibility: 'public',
        storagePrefix: 'x/',
        groups: [],
        holds: [],
        imageCount: 0
      })
    ).insertedId;
    expect(await names()).toEqual(['Public set']);
    expect((await call(`/api/datasets/${unowned}`, { user: OWNER })).status).toBe(404);
  });

  it('gives each group role its permissions, and a removed uploader none', async () => {
    const id = await groupDataset();
    const permissions = async (user: string) => (await call(`/api/datasets/${id}`, { user })).body.data.permissions;
    expect(await permissions(MEMBER)).toEqual({ read: true, contribute: true, manage: false, own: false });
    expect(await permissions(GROUP_OWNER)).toEqual({ read: true, contribute: true, manage: true, own: true });

    delete roles[MEMBER];
    expect((await call(`/api/datasets/${id}`, { user: MEMBER })).status).toBe(403);
    expect((await call('/api/datasets', { user: MEMBER })).body.data.datasets).toEqual([]);
    expect((await call(`/api/datasets/${id}/download`, { user: MEMBER })).status).toBe(403);
    expect(
      (
        await call(`/api/datasets/${id}/archive/upload-url`, {
          method: 'POST',
          user: MEMBER,
          body: { filename: 'x.zip' }
        })
      ).status
    ).toBe(403);
    expect((await call(`/api/datasets/${id}`, { method: 'DELETE', user: MEMBER })).status).toBe(403);
    // The group keeps it.
    expect((await call(`/api/datasets/${id}`, { user: ADMIN })).status).toBe(200);
  });

  it('lists the groups a dataset can belong to', async () => {
    expect((await call('/api/datasets/groups')).status).toBe(401);
    expect((await call('/api/datasets/groups', { user: MEMBER })).body.data).toEqual([
      { id: GROUP, name: 'Team', role: 'member' }
    ]);
  });
});

describe("an assistant's read-only key, the asker's own and not limited to a project", () => {
  const askerKey = async (userId: string) =>
    (
      await createApiKey({
        userId,
        userEmail: `${userId}@example.test`,
        userName: 'Asker',
        name: 'vivi',
        scopes: ['vision:read', 'dataset:read', 'analysis:read'],
        project: null
      })
    ).token;
  const withKey = (path: string, token: string, method = 'GET') =>
    fetch(`${baseUrl}${path}`, { method, headers: { Authorization: `Bearer ${token}` } }).then(async (response) => ({
      status: response.status,
      body: (await response.json()) as Body
    }));
  const names = async (token: string, search = 'driving') =>
    ((await withKey(`/api/datasets?search=${search}`, token)).body.data.datasets as { name: string }[])
      .map((row) => row.name)
      .sort();

  it("finds the asker's own, the public and the group's datasets by their words, and never another person's private one", async () => {
    await createDataset({ name: 'Open driving', visibility: 'public' }, STRANGER);
    await createDataset({ name: 'My driving' }, MEMBER);
    await createDataset({ name: 'Their driving' }, STRANGER);
    await groupDataset('Team driving');

    expect(await names(await askerKey(MEMBER))).toEqual(['My driving', 'Open driving', 'Team driving']);
    expect(await names(await askerKey(STRANGER))).toEqual(['Open driving', 'Their driving']);
  });

  it('loses the group’s dataset the moment the asker leaves the group', async () => {
    const id = await groupDataset('Team driving');
    const token = await askerKey(MEMBER);
    expect(await names(token)).toEqual(['Team driving']);
    expect((await withKey(`/api/datasets/${id}`, token)).status).toBe(200);
    delete roles[MEMBER];
    expect(await names(token)).toEqual([]);
    expect((await withKey(`/api/datasets/${id}`, token)).status).toBe(403);
  });

  it('refuses another person’s private dataset by id, without saying anything about it', async () => {
    const id = await createDataset({ name: 'Their driving' }, STRANGER);
    const response = await withKey(`/api/datasets/${id}`, await askerKey(MEMBER));
    expect(response.status).toBe(403);
    expect(JSON.stringify(response.body)).not.toContain('Their driving');
  });

  it('cannot change a dataset it can read', async () => {
    const id = await createDataset({ name: 'My driving' }, MEMBER);
    expect((await withKey(`/api/datasets/${id}`, await askerKey(MEMBER), 'DELETE')).status).toBe(403);
    expect(await Dataset.countDocuments({ _id: id })).toBe(1);
  });
});

describe('a pipeline key limited to one project', () => {
  const pipelineKey = async (scopes: ('vision:read' | 'vision:write' | 'dataset:read')[]) =>
    (
      await createApiKey({
        userId: OWNER,
        userEmail: `${OWNER}@example.test`,
        userName: 'Owner',
        name: 'pipeline',
        scopes,
        project: { id: '0000000000000000000000cc', name: 'road-seg' }
      })
    ).token;
  const withKey = (path: string, token: string, method = 'GET') =>
    fetch(`${baseUrl}${path}`, { method, headers: { Authorization: `Bearer ${token}` } }).then(async (response) => ({
      status: response.status,
      body: (await response.json()) as Body
    }));

  it('reads public datasets and its project owner’s private datasets', async () => {
    const publicId = await createDataset({ name: 'Public set', visibility: 'public' });
    const privateId = await createDataset({ name: 'Private set' });
    const token = await pipelineKey(['vision:read', 'vision:write']);

    expect((await withKey(`/api/datasets/${publicId}`, token)).status).toBe(200);
    const listed = await withKey('/api/datasets', token);
    expect(listed.status).toBe(200);
    expect(JSON.stringify(listed.body)).toContain('Public set');
    expect(JSON.stringify(listed.body)).toContain('Private set');
    expect((await withKey(`/api/datasets/${privateId}`, token)).status).toBe(200);
    const otherId = await createDataset({ name: 'Other private' }, STRANGER);
    expect((await withKey(`/api/datasets/${otherId}`, token)).status).toBe(403);
  });

  it('downloads its group owner’s archive but cannot discover unrelated groups or trash', async () => {
    const id = await groupDataset();
    await Dataset.updateOne(
      { _id: id },
      { $set: { archive: { fileId: 'archive', filename: 'set.zip', size: 42, uploadedAt: new Date() } } }
    );
    vi.mocked(projectDatasetOwner).mockResolvedValue({ kind: 'group', id: GROUP });
    const token = await pipelineKey(['vision:write']);
    expect((await withKey(`/api/datasets/${id}/download`, token)).body.data).toMatchObject({
      downloadUrl: 'signed:archive'
    });
    expect((await withKey('/api/datasets/groups', token)).status).toBe(403);
    expect((await withKey('/api/datasets/trash', token)).status).toBe(403);
    const ownId = await createDataset({ name: 'Personal private' });
    expect((await withKey(`/api/datasets/${ownId}`, token)).status).toBe(403);
    vi.mocked(projectDatasetOwner).mockRejectedValueOnce(
      new (await vi.importActual<typeof import('@visin/backend-core')>('@visin/backend-core')).ForbiddenError(
        'No live contribution'
      )
    );
    expect((await withKey(`/api/datasets/${id}/download`, token)).status).toBe(403);
  });

  it('cannot change a dataset, even its owner’s', async () => {
    const id = await createDataset({ name: 'Public set', visibility: 'public' });

    expect((await withKey(`/api/datasets/${id}`, await pipelineKey(['vision:write']), 'DELETE')).status).toBe(403);
  });
});

describe('who owns a dataset', () => {
  const identities = new Map([
    [OWNER, { id: OWNER, handle: 'ann-lee', name: 'Ann Lee', picture: 'https://p.test/ann.jpg' }],
    [MEMBER, { id: MEMBER }],
    // A group with a public page.
    [GROUP, { id: GROUP, handle: 'team-page', name: 'Team page' }]
  ]);
  const owners = async (path: string, user?: string) =>
    Object.fromEntries(
      ((await call(path, { user })).body.data.datasets as { name: string; owner: unknown }[]).map((row) => [
        row.name,
        row.owner
      ])
    );

  beforeEach(() => {
    vi.mocked(lookupOwnerIdentities).mockReset();
    vi.mocked(lookupOwnerIdentities).mockImplementation(async function (owners) {
      return new Map([...identities].filter(([id]) => owners.some((owner) => owner.id === id)));
    });
  });

  it('names each person who owns a listed dataset, asking once for the list, and shows a hidden profile as an id', async () => {
    await createDataset({ name: 'Ann set', visibility: 'public' }, OWNER);
    await createDataset({ name: 'Quiet set', visibility: 'public' }, MEMBER);
    // Creating answers with the dataset too, which asks for its own owner.
    vi.mocked(lookupOwnerIdentities).mockClear();

    const listed = await owners('/api/datasets');

    expect(listed['Ann set']).toEqual({
      kind: 'user',
      id: OWNER,
      handle: 'ann-lee',
      name: 'Ann Lee',
      picture: 'https://p.test/ann.jpg'
    });
    expect(listed['Quiet set']).toEqual({ kind: 'user', id: MEMBER });
    expect(lookupOwnerIdentities).toHaveBeenCalledTimes(1);
  });

  it('names a group with a public page to anyone, and to its members by the name they know it by', async () => {
    await createDataset(
      { name: 'Team public', owner: { kind: 'group', id: GROUP }, visibility: 'public' },
      GROUP_OWNER
    );
    const page = { kind: 'group', id: GROUP, handle: 'team-page', name: 'Team page' };

    expect((await owners('/api/datasets'))['Team public']).toEqual(page);
    expect((await owners('/api/datasets', STRANGER))['Team public']).toEqual(page);
    expect((await owners('/api/datasets', MEMBER))['Team public']).toEqual({ ...page, name: 'Team' });
  });

  it('keeps a private group dataset to its members, named as they know the group', async () => {
    await groupDataset('Team set', MEMBER);

    expect((await owners(`/api/datasets?owner=${GROUP}`, MEMBER))['Team set']).toEqual({
      kind: 'group',
      id: GROUP,
      handle: 'team-page',
      name: 'Team'
    });
    expect((await owners(`/api/datasets?owner=${GROUP}`, STRANGER))['Team set']).toBeUndefined();
  });

  it('names the owner of a single dataset, and lists it without them when auth-service is silent', async () => {
    const id = await createDataset({ name: 'Ann set', visibility: 'public' }, OWNER);

    expect((await call(`/api/datasets/${id}`)).body.data.owner).toMatchObject({ handle: 'ann-lee', name: 'Ann Lee' });

    vi.mocked(lookupOwnerIdentities).mockResolvedValue(new Map());
    expect((await owners('/api/datasets'))['Ann set']).toEqual({ kind: 'user', id: OWNER });
  });

  it("lists one person's datasets for a profile, only those a visitor may read", async () => {
    await createDataset({ name: 'Ann public', visibility: 'public' }, OWNER);
    await createDataset({ name: 'Ann private' }, OWNER);
    await createDataset({ name: 'Other public', visibility: 'public' }, MEMBER);

    expect(Object.keys(await owners(`/api/datasets?user=${OWNER}`))).toEqual(['Ann public']);
    expect(Object.keys(await owners(`/api/datasets?user=${OWNER}`, OWNER)).sort()).toEqual([
      'Ann private',
      'Ann public'
    ]);
    expect(Object.keys(await owners(`/api/datasets?user=${MEMBER}`))).toEqual(['Other public']);
    expect((await call('/api/datasets?user=ann-lee')).status).toBe(400);
  });
});
