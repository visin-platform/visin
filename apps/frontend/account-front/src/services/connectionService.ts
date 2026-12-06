import { ApiResponse } from '../types';
import { Connection } from '../types/connection';
import { authApiClient } from './authApiClient';
import { unwrap } from '@visin/frontend-core';

/**
 * Connected assistants live on auth-service, which is the OAuth authorization
 * server. Shares `authApiClient` with the profile and API-key services — same
 * origin, same session cookie.
 */
export const connectionService = {
  list: async (): Promise<Connection[]> =>
    unwrap(await authApiClient.get<ApiResponse<Connection[]>>('/oauth/connections')),

  revoke: async (clientId: string): Promise<void> => {
    await authApiClient.delete<ApiResponse<never>>(`/oauth/connections/${clientId}`);
  }
};
