import { unwrap, type ApiClient, type ApiResponse } from './apiClient';

/**
 * A key as auth-service hands it back. Never carries the secret: the token is returned on creation and on each explicit
 * reveal, and nowhere else. `Scope` is for an app that knows the scopes by name.
 */
export interface ApiKey<Scope extends string = string> {
  id: string;
  name: string;
  /** the public half, enough to tell two keys apart and not enough to use one */
  prefix: string;
  scopes: Scope[];
  /**
   * The one project the key is limited to (a training pipeline's key, made from the project's settings), or null for a
   * key that reaches whatever its owner can. Absent on keys listed by an auth-service from before project limits.
   */
  project?: { id: string; name: string } | null;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
}

export interface CreateApiKeyRequest<Scope extends string = string> {
  name: string;
  scopes: readonly Scope[];
  expiresInDays?: number;
  /** Limits the key to one project. */
  projectId?: string;
}

export interface CreatedApiKey<Scope extends string = string> {
  key: ApiKey<Scope>;
  /** shown once, then unrecoverable except through an explicit reveal */
  token: string;
}

/** The caller's own API keys, on auth-service: `client` is one whose base URL is auth-service's. */
export function createApiKeyService<Scope extends string = string>(client: ApiClient) {
  return {
    list: (): Promise<ApiKey<Scope>[]> => client.data<ApiKey<Scope>[]>('/auth/api-keys'),

    create: async (request: CreateApiKeyRequest<Scope>): Promise<CreatedApiKey<Scope>> =>
      unwrap(await client.post<ApiResponse<CreatedApiKey<Scope>>>('/auth/api-keys', request)),

    /**
     * A POST despite reading, matching the endpoint: the reveal is counted and timestamped, and a URL that returns a
     * live credential would end up in browser history and access logs.
     */
    reveal: async (id: string): Promise<string> =>
      unwrap(await client.post<ApiResponse<{ token: string }>>(`/auth/api-keys/${id}/reveal`, {})).token,

    revoke: async (id: string): Promise<ApiKey<Scope>> =>
      unwrap(await client.post<ApiResponse<ApiKey<Scope>>>(`/auth/api-keys/${id}/revoke`, {})),

    remove: async (id: string): Promise<void> => {
      await client.delete(`/auth/api-keys/${id}`);
    }
  };
}
