import type { Request } from 'express';
import { describe, expect, it } from 'vitest';
import { actorName, callerOf } from '../../auth/caller';
import { UnauthorizedError } from '../../errors/HttpError';

const request = (user: Request['user'], headers: Request['headers'] = {}) => ({ user, headers }) as Request;

describe('callerOf', () => {
  it('takes the identity and only the credential headers', () => {
    const caller = callerOf(
      request(
        { id: 'u1', email: 'a@example.test', name: 'Alice' },
        { cookie: 'access_token=t', authorization: 'Bearer t', origin: 'https://example.test' }
      )
    );
    expect(caller).toEqual({
      id: 'u1',
      email: 'a@example.test',
      name: 'Alice',
      forwardHeaders: { cookie: 'access_token=t', authorization: 'Bearer t' }
    });
  });

  it('forwards nothing when no credential header came', () => {
    expect(callerOf(request({ id: 'u1' })).forwardHeaders).toEqual({});
  });

  it('refuses a request nobody is signed in on', () => {
    expect(() => callerOf(request(undefined))).toThrow(UnauthorizedError);
  });
});

describe('actorName', () => {
  it('prefers the name, then the address’s local part', () => {
    expect(actorName({ name: 'Alice', email: 'a@example.test' })).toBe('Alice');
    expect(actorName({ email: 'alice@example.test' })).toBe('alice');
    expect(actorName({})).toBe('You');
  });
});
