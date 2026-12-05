import { bearerToken } from '../../auth/bearer';

const token = (authorization?: string) => bearerToken({ headers: { authorization } });

describe('bearerToken', () => {
  it.each(['Bearer abc.def', 'bearer abc.def', 'BEARER   abc.def', 'Bearer abc.def  '])('reads %j', (header) => {
    expect(token(header)).toBe('abc.def');
  });

  it.each([undefined, '', 'abc.def', 'Basic dXNlcjpwYXNz', 'Token Bearer abc', 'Bearer', 'Bearer ', 'Bearer a b'])(
    'takes no token from %j',
    (header) => {
      expect(token(header)).toBeUndefined();
    }
  );
});
