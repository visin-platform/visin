import { createApiClient, createApiKeyService, type ApiKey } from '@visin/frontend-core';
import { getGlobalConfig } from '../config/ConfigProvider';

/**
 * API keys live on auth-service, not vision-service, so this is the one
 * vision-front service that does not go through `visionApi`. Only the keys a
 * pipeline uses are handled here; Account → API keys manages all of them.
 */
const keys = createApiKeyService(createApiClient({ baseUrl: () => getGlobalConfig().AUTH_SERVICE_URL || '' }));

export type { ApiKey };

/** What a training script needs to send runs and results, and to read them back. */
export const PIPELINE_SCOPES = ['vision:read', 'vision:write'] as const;

export const apiKeyService = {
  /** The caller's own keys limited to this project, newest first. */
  async listForProject(projectId: string): Promise<ApiKey[]> {
    return (await keys.list()).filter((key) => key.project?.id === projectId);
  },

  /** A key limited to the project, carrying only what a pipeline needs. */
  createPipelineKey(projectId: string, name: string, expiresInDays?: number): Promise<{ key: ApiKey; token: string }> {
    return keys.create({ name, scopes: PIPELINE_SCOPES, projectId, ...(expiresInDays ? { expiresInDays } : {}) });
  },

  async revoke(id: string): Promise<void> {
    await keys.revoke(id);
  }
};
