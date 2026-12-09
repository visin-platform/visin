import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../config/ConfigProvider', () => ({
  getGlobalConfig: () => ({ GROUP_PUBLIC_URL: 'http://group-api.test' })
}));

import { groupService } from './groupService';

const group = { _id: 'g1', name: 'Team', members: [] };

const stubFetch = (body: unknown = { success: true, data: group }, status = 200) => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(
      status === 204 ? new Response(null, { status }) : new Response(JSON.stringify(body), { status })
    );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('groupService reads', () => {
  it('lists my groups', async () => {
    const fetchMock = stubFetch({ success: true, data: [group] });

    await expect(groupService.listMine()).resolves.toEqual([group]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/mine');
    // group-service authenticates browsers via the shared access_token cookie.
    expect(fetchMock.mock.calls[0][1].credentials).toBe('include');
  });

  it("reads a group's activity", async () => {
    const fetchMock = stubFetch({ success: true, data: [] });

    await expect(groupService.activity('g1')).resolves.toEqual([]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/g1/activity');
  });

  it('lists deleted groups', async () => {
    const fetchMock = stubFetch({ success: true, data: [] });

    await expect(groupService.listDeleted()).resolves.toEqual([]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/mine/deleted');
  });
});

describe('groupService group mutations', () => {
  it('creates a group', async () => {
    const fetchMock = stubFetch();

    await expect(groupService.create('Team')).resolves.toEqual(group);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ name: 'Team' }));
  });

  it('renames a group', async () => {
    const fetchMock = stubFetch();

    await groupService.rename('g1', 'New');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups/g1');
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe(JSON.stringify({ name: 'New' }));
  });

  it("sets a group's public page with the same PATCH as a rename, and only the parts given", async () => {
    const fetchMock = stubFetch();

    await groupService.updatePage('g1', { handle: 'road-lab', description: '', profilePublic: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups/g1');
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe(JSON.stringify({ handle: 'road-lab', description: '', profilePublic: true }));
  });

  it('soft-deletes a group', async () => {
    const fetchMock = stubFetch(undefined, 204);

    await expect(groupService.remove('g1')).resolves.toBeUndefined();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups/g1');
    expect(init.method).toBe('DELETE');
  });

  it('restores a group', async () => {
    const fetchMock = stubFetch();

    await expect(groupService.restore('g1')).resolves.toEqual(group);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/g1/restore');
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
  });

  it('permanently deletes a group', async () => {
    const fetchMock = stubFetch(undefined, 204);

    await groupService.deleteForever('g1');
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/g1/permanent');
    expect(fetchMock.mock.calls[0][1].method).toBe('DELETE');
  });
});

describe('groupService member mutations', () => {
  it('creates an invitation', async () => {
    const fetchMock = stubFetch();

    await groupService.createInvitation('g1', 'admin');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups/g1/invitations');
    expect(init.body).toBe(JSON.stringify({ role: 'admin' }));
  });

  it('updates a member role, encoding the account ID in the path', async () => {
    const fetchMock = stubFetch();

    await groupService.updateMemberRole('g1', 'a+b@x.com', 'member');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups/g1/members/a%2Bb%40x.com');
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe(JSON.stringify({ role: 'member' }));
  });

  it('removes a member', async () => {
    const fetchMock = stubFetch();

    await groupService.removeMember('g1', 'member@x.com');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://group-api.test/api/groups/g1/members/member%40x.com');
    expect(init.method).toBe('DELETE');
  });

  it('surfaces the service message on rejection', async () => {
    stubFetch({ message: 'Group must have at least one owner' }, 409);

    await expect(groupService.removeMember('g1', 'owner@x.com')).rejects.toThrow('Group must have at least one owner');
  });
});

describe('base URL', () => {
  it('falls back to an empty base URL when GROUP_PUBLIC_URL is unconfigured', async () => {
    vi.doMock('../config/ConfigProvider', () => ({ getGlobalConfig: () => ({}) }));
    vi.resetModules();
    const { groupService: fresh } = await import('./groupService');
    const fetchMock = stubFetch({ success: true, data: [] });

    await fresh.listMine();

    expect(fetchMock.mock.calls[0][0]).toBe('/api/groups/mine');
    vi.doUnmock('../config/ConfigProvider');
  });
});

it('revokes pending invitations', async () => {
  const fetchMock = stubFetch(undefined, 204);
  await groupService.revokeInvitations('g1');
  expect(fetchMock.mock.calls[0][0]).toContain('/g1/invitations');
  expect(fetchMock.mock.calls[0][1].method).toBe('DELETE');
});
it.each(['previewInvitation', 'acceptInvitation'] as const)(
  '%s sends the secret only in the request body',
  async (action) => {
    const fetchMock = stubFetch();
    await groupService[action]('secret-token');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain(action === 'previewInvitation' ? '/invitations/preview' : '/invitations/accept');
    expect(url).not.toContain('secret-token');
    expect(init.body).toBe(JSON.stringify({ token: 'secret-token' }));
    expect(init.method).toBe('POST');
  }
);

describe('groupService: "Add member" and invitations to an account', () => {
  it('searches candidates with the query encoded', async () => {
    const fetchMock = stubFetch({ success: true, data: [{ id: 'u1', email: 'm••••@example.test' }] });
    await expect(groupService.searchCandidates('g1', 'mari tamm')).resolves.toEqual([
      { id: 'u1', email: 'm••••@example.test' }
    ]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/g1/candidates?q=mari%20tamm');
  });

  it('invites an account with a role', async () => {
    const fetchMock = stubFetch({ success: true, data: { id: 'i1' } });
    await expect(groupService.inviteAccount('g1', 'u1', 'admin')).resolves.toEqual({ id: 'i1' });
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/g1/invitations');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ userId: 'u1', role: 'admin' });
  });

  it('lists, accepts and declines my invitations', async () => {
    let fetchMock = stubFetch({ success: true, data: [{ id: 'i1' }] });
    await expect(groupService.listMyInvitations()).resolves.toEqual([{ id: 'i1' }]);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/invitations/mine');

    fetchMock = stubFetch({ success: true, data: group });
    await expect(groupService.acceptMyInvitation('i1')).resolves.toEqual(group);
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/invitations/i1/accept');

    fetchMock = stubFetch(undefined, 204);
    await groupService.declineMyInvitation('i1');
    expect(fetchMock.mock.calls[0][0]).toBe('http://group-api.test/api/groups/invitations/i1/decline');
  });
});

describe('groupService pictures', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn(), clear: vi.fn() });
  });

  it('PUTs the image itself to the group, as what it is, and returns the picture address', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(
          JSON.stringify({ success: true, data: { picture: 'https://group.example.test/api/public/avatars/g1?v=1' } }),
          { status: 200 }
        )
      );
    vi.stubGlobal('fetch', fetchMock);
    const image = new Blob(['pixels'], { type: 'image/webp' });

    const picture = await groupService.uploadPicture('g1', image);

    expect(picture).toBe('https://group.example.test/api/public/avatars/g1?v=1');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/groups\/g1\/picture$/);
    expect(init.method).toBe('PUT');
    expect(init.body).toBe(image);
    expect(init.headers['Content-Type']).toBe('image/webp');
  });

  it("DELETEs the group's picture", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await groupService.removePicture('g1');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/groups\/g1\/picture$/);
    expect(init.method).toBe('DELETE');
  });
});
