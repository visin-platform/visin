import { vi, type Mock } from 'vitest';
vi.mock('../../models/Session', async () => {
  const module = await (async () =>
    (
      await vi.importActual<typeof import('../helpers/sessionModelMock')>('../helpers/sessionModelMock')
    ).sessionModule())();
  return Object.assign({ default: module }, module);
});
import { Session, type ISession } from '../../models/Session';
import { continueSessionAlone, renewSession } from '../../services/sessionService';
import type { IUser } from '../../models/User';
import { makeSession } from '../helpers/sessionModelMock';

const mockedSession = Session as unknown as Record<string, Mock>;

beforeAll(() => {
  process.env.JWT_SECRET = 'session-service-test-secret';
});
afterAll(() => {
  delete process.env.JWT_SECRET;
});
beforeEach(() => vi.clearAllMocks());

describe('renewSession', () => {
  const user = { id: '507f1f77bcf86cd799439011', email: 'user@example.test', name: 'User', tokenVersion: 1 };

  it('renews nothing when the session was revoked after the middleware checked it', async () => {
    mockedSession.findOneAndUpdate.mockResolvedValue(null);

    await expect(renewSession(user, makeSession() as unknown as ISession)).rejects.toThrow('Session has ended');
  });

  it('skips the write for a session renewed moments ago', async () => {
    const session = makeSession({ lastSeenAt: new Date() }) as unknown as ISession;

    const signed = await renewSession(user, session);

    expect(mockedSession.findOneAndUpdate).not.toHaveBeenCalled();
    expect(signed.expiresAt).toBe(session.expiresAt);
  });
});

describe('without a session attached', () => {
  const user = { id: '507f1f77bcf86cd799439011', email: 'user@example.test', name: 'User', tokenVersion: 1 };

  it('renews nothing and creates no session', async () => {
    await expect(renewSession(user, undefined)).rejects.toMatchObject({
      statusCode: 401,
      message: 'Session has ended'
    });
    expect(mockedSession.create).not.toHaveBeenCalled();
  });

  it('does not continue a session that is not there, nor revoke the others', async () => {
    const updated = { _id: { toString: () => user.id }, email: user.email, tokenVersion: 2 } as unknown as IUser;

    await expect(continueSessionAlone(user, undefined, updated)).rejects.toMatchObject({ statusCode: 401 });
    expect(mockedSession.deleteMany).not.toHaveBeenCalled();
    expect(mockedSession.create).not.toHaveBeenCalled();
  });
});
