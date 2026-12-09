import { vi } from 'vitest';
vi.mock('mongoose', async () => {
  const module = await (async () => ({
    ...(await vi.importActual<typeof import('mongoose')>('mongoose')),
    connection: { readyState: 1, collection: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});
import mongoose from 'mongoose';
import { isCurrentSession, SESSION_TOKEN_TYPE, USER_SESSIONS_COLLECTION } from '../../auth/session';

const connection = mongoose.connection as unknown as { readyState: number };
const iat = 1_700_000_000;
const sid = '64b7f1f77bcf86cd79943aaa';
const claims = {
  id: '507f1f77bcf86cd799439011',
  email: 'User@Example.test',
  tokenVersion: 3,
  sid,
  typ: SESSION_TOKEN_TYPE,
  iat,
  exp: iat + 90 * 86400
};
const users = { findOne: vi.fn(), updateOne: vi.fn() };
const sessions = { findOne: vi.fn() };
const options = { projection: { _id: 1 }, readPreference: 'primary', maxTimeMS: 3000 };
beforeEach(() => {
  connection.readyState = 1;
  vi.spyOn(mongoose.connection, 'collection').mockImplementation(function (name: string) {
    return (name === 'users' ? users : sessions) as unknown as mongoose.Collection;
  });
  users.findOne.mockReset().mockResolvedValue({ _id: new mongoose.Types.ObjectId(claims.id) });
  users.updateOne.mockReset().mockResolvedValue({ modifiedCount: 1 });
  sessions.findOne.mockReset().mockResolvedValue({ _id: new mongoose.Types.ObjectId(sid) });
});
afterEach(() => vi.restoreAllMocks());

it('checks the account identity/version and the unexpired session on the primary, reading ids (and last activity) only', async () => {
  expect(await isCurrentSession(claims)).toBe(true);
  expect(users.findOne).toHaveBeenCalledWith(
    {
      _id: new mongoose.Types.ObjectId(claims.id),
      email: 'user@example.test',
      kind: { $ne: 'assistant' },
      status: { $nin: ['suspended', 'deleted'] },
      tokenVersion: 3
    },
    { ...options, projection: { _id: 1, lastActiveAt: 1 } }
  );
  expect(mongoose.connection.collection).toHaveBeenCalledWith(USER_SESSIONS_COLLECTION);
  expect(sessions.findOne).toHaveBeenCalledWith(
    {
      _id: new mongoose.Types.ObjectId(sid),
      userId: new mongoose.Types.ObjectId(claims.id),
      expiresAt: { $gt: expect.any(Date) }
    },
    options
  );
});

it('rejects a token whose session was revoked or has expired', async () => {
  sessions.findOne.mockResolvedValue(null);
  expect(await isCurrentSession(claims)).toBe(false);
});

it('rejects a live session on an account whose version moved on', async () => {
  users.findOne.mockResolvedValue(null);
  expect(await isCurrentSession(claims)).toBe(false);
});

it.each([
  null,
  undefined,
  'jwt-string',
  {},
  { ...claims, id: '' },
  { ...claims, id: 'wrong' },
  { ...claims, email: '' },
  { ...claims, email: undefined },
  { ...claims, sid: '' },
  { ...claims, sid: 'not-an-id' },
  { ...claims, sid: 42 },
  { ...claims, sid: undefined },
  // Untyped (signed before session tokens carried a type) or typed as something else.
  { ...claims, typ: undefined },
  { ...claims, typ: 'mcp_access' },
  { ...claims, typ: 'something-new' },
  ...[undefined, null, '3', 0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1].map((tokenVersion) => ({
    ...claims,
    tokenVersion
  }))
])('rejects malformed, versionless or session-less claims before any query: %j', async (value) => {
  expect(await isCurrentSession(value)).toBe(false);
  expect(users.findOne).not.toHaveBeenCalled();
  expect(sessions.findOne).not.toHaveBeenCalled();
});

it('does not buffer authentication while disconnected, and reports an outage rather than a refusal', async () => {
  connection.readyState = 0;
  await expect(isCurrentSession(claims)).rejects.toMatchObject({ statusCode: 503 });
  expect(users.findOne).not.toHaveBeenCalled();
});

it('never reuses a previous successful check', async () => {
  expect(await isCurrentSession(claims)).toBe(true);
  sessions.findOne.mockResolvedValue(null);
  expect(await isCurrentSession(claims)).toBe(false);
  expect(sessions.findOne).toHaveBeenCalledTimes(2);
});

it('propagates database failures to the fail-closed middleware', async () => {
  sessions.findOne.mockRejectedValue(new Error('database unavailable'));
  await expect(isCurrentSession(claims)).rejects.toThrow('database unavailable');
});

it('stamps the account active when its last activity is stale, and only then', async () => {
  users.findOne.mockResolvedValue({
    _id: new mongoose.Types.ObjectId(claims.id),
    lastActiveAt: new Date(Date.now() - 60 * 60_000)
  });
  expect(await isCurrentSession(claims)).toBe(true);
  expect(users.updateOne).toHaveBeenCalledTimes(1);
  const [filter, update] = users.updateOne.mock.calls[0];
  expect(filter._id).toEqual(new mongoose.Types.ObjectId(claims.id));
  expect(update).toEqual({ $set: { lastActiveAt: expect.any(Date) } });
  users.updateOne.mockClear();
  users.findOne.mockResolvedValue({ _id: new mongoose.Types.ObjectId(claims.id), lastActiveAt: new Date() });
  expect(await isCurrentSession(claims)).toBe(true);
  expect(users.updateOne).not.toHaveBeenCalled();
});

it('never lets recording activity fail the check, whether the write rejects or throws', async () => {
  users.updateOne.mockRejectedValueOnce(new Error('write failed'));
  expect(await isCurrentSession(claims)).toBe(true);
  users.updateOne.mockImplementationOnce(() => {
    throw new Error('driver threw');
  });
  expect(await isCurrentSession(claims)).toBe(true);
  sessions.findOne.mockResolvedValue(null);
  users.updateOne.mockClear();
  expect(await isCurrentSession(claims)).toBe(false);
  expect(users.updateOne).not.toHaveBeenCalled();
});
