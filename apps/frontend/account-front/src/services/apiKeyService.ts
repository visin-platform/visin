import { createApiKeyService } from '@visin/frontend-core';
import type { ApiKeyScope } from '../types/apiKey';
import { authApiClient } from './authApiClient';

/**
 * API keys live on auth-service, which is the service that already knows who you are. Every other service only ever
 * verifies a presented key. Shares `authApiClient` with profileService: same origin, same `access_token` cookie.
 */
export const apiKeyService = createApiKeyService<ApiKeyScope>(authApiClient);
