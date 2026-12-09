import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiClient } from './apiClient';
import { createApiKeyService } from './apiKeys';

const keys = createApiKeyService(createApiClient({ baseUrl: () => 'https://auth.example.test' }));
const answer = (data: unknown) => {
  const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ success: true, data })));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

describe('createApiKeyService', () => {
  it('lists and creates keys, returning the payload', async () => {
    const fetchMock = answer([{ id: 'k1' }]);
    await expect(keys.list()).resolves.toEqual([{ id: 'k1' }]);
    await keys.create({ name: 'ci', scopes: ['vision:read'], projectId: 'p1' });
    expect(fetchMock.mock.calls[1][0]).toBe('https://auth.example.test/auth/api-keys');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      name: 'ci',
      scopes: ['vision:read'],
      projectId: 'p1'
    });
  });

  it('reveals with a POST, and revokes and removes one key', async () => {
    const fetchMock = answer({ token: 'vsn_x' });
    await expect(keys.reveal('k1')).resolves.toBe('vsn_x');
    await keys.revoke('k1');
    await keys.remove('k1');
    expect(
      fetchMock.mock.calls.map(([url, init]) => `${init.method} ${url.replace('https://auth.example.test', '')}`)
    ).toEqual(['POST /auth/api-keys/k1/reveal', 'POST /auth/api-keys/k1/revoke', 'DELETE /auth/api-keys/k1']);
  });
});
