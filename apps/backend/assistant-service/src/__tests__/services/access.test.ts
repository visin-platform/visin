import { fetchWithTimeout } from '@visin/backend-core';
import type { Request } from 'express';
import { vi } from 'vitest';
import type { ChatConversation } from '../../models/ChatConversation';
import { Conversation } from '../../models/ChatConversation';
import { accessCache, authorize, checkAccess, endpoint, groups, peer } from '../../services/access';

/** What this copy of the access rule asks other services; who it lets in is in `sharedAccessCases.test.ts`. */
vi.mock('@visin/backend-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@visin/backend-core')>()),
  fetchWithTimeout: vi.fn(),
  createGroupServiceClient: () => ({ checkMembership: vi.fn(), getMyGroups: vi.fn() })
}));
vi.mock('../../models/ChatConversation', () => ({ Conversation: { findOne: vi.fn() } }));
const fetchPeer = vi.mocked(fetchWithTimeout);
const req = {
  user: { id: 'alice' },
  headers: { cookie: 'session=cookie', authorization: 'Bearer token' }
} as unknown as Request;
const environment = { ...process.env };
beforeEach(() => {
  vi.resetAllMocks();
  process.env.VISION_SERVICE_URL = 'https://vision.example.test/';
});
afterAll(() => {
  process.env = environment;
});
const response = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });
const conversation = (extra: Record<string, unknown>) => ({ participants: [], ...extra }) as unknown as ChatConversation;
const member = (userId: string, state = 'active', extra: Record<string, unknown> = {}) => ({
  userId,
  state,
  joinedAt: new Date(),
  joinedSeq: 3,
  ...extra
});

describe("The access check", () => {
  it('reads an internal address before a service address, without a trailing slash', () => {
    process.env.VISION_INTERNAL_URL = 'http://vision:4010/';
    expect(endpoint('VISION')).toBe('http://vision:4010');
    delete process.env.VISION_INTERNAL_URL;
    expect(endpoint('VISION')).toBe('https://vision.example.test');
  });

  it.each([401, 403, 404])('hides a resource from a person who may not read it (%i)', async (status) => {
    fetchPeer.mockResolvedValue(response({}, status));
    await expect(peer('VISION', '/api/projects/p1', req)).rejects.toThrow('Resource unavailable');
  });

  it('tells a failing upstream from a refusal, and forwards the person’s credentials', async () => {
    fetchPeer.mockResolvedValue(response({}, 503));
    await expect(peer('VISION', '/api/projects/p1', req)).rejects.toThrow('Could not verify resource access');
    expect(fetchPeer).toHaveBeenCalledWith(
      'https://vision.example.test/api/projects/p1',
      expect.objectContaining({ headers: { cookie: 'session=cookie', authorization: 'Bearer token' } })
    );
  });

  it('asks about a project once per request, and uses a roster already known', async () => {
    const c = conversation({ kind: 'project', createdBy: 'alice', groupId: 'g1', projectId: 'p1' });
    fetchPeer.mockResolvedValue(response({ data: { _id: 'p1', owner: { kind: 'group', id: 'g1' } } }));
    const cache = accessCache(['g1']);
    await expect(checkAccess(req, c, false, cache)).resolves.toBe(c);
    await expect(checkAccess(req, c, false, cache)).resolves.toBe(c);
    expect(fetchPeer).toHaveBeenCalledTimes(1);
    expect(groups.checkMembership).not.toHaveBeenCalled();
  });

  it('refuses a project discussion after its project changed owner', async () => {
    vi.mocked(groups.checkMembership).mockResolvedValue({ member: true, role: 'member' });
    fetchPeer.mockResolvedValue(response({ data: { _id: 'p1', owner: { kind: 'group', id: 'g2' } } }));
    const c = conversation({ kind: 'project', createdBy: 'alice', groupId: 'g1', projectId: 'p1' });
    await expect(checkAccess(req, c)).rejects.toThrow('Project discussion is unavailable after an ownership change');
    fetchPeer.mockResolvedValue(response({ data: { _id: 'p1', owner: { kind: 'user', id: 'someone-else' } } }));
    await expect(checkAccess(req, conversation({ kind: 'project', createdBy: 'alice', projectId: 'p1' }))).rejects.toThrow(
      'Project discussion is unavailable'
    );
  });

  it('finds a live conversation and checks it, or says it is not there', async () => {
    vi.mocked(Conversation.findOne).mockResolvedValueOnce(null as never);
    await expect(authorize(req, 'c1')).rejects.toThrow('Conversation not found');
    const found = conversation({ kind: 'room', participants: [member('alice')] });
    vi.mocked(Conversation.findOne).mockResolvedValueOnce(found as never);
    await expect(authorize(req, 'c1', true)).resolves.toBe(found);
    expect(Conversation.findOne).toHaveBeenLastCalledWith(expect.objectContaining({ _id: 'c1', deletedAt: null }));
  });
});
