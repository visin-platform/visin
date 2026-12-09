import { createApiClient, unwrap, type ApiResponse } from '../apiClient';
import type {
  AnalystCapabilities,
  AnalystBackfillResult,
  AnalystModels,
  AnalystPriceRefreshResult,
  AnalystPriceTable,
  AnalystProviderId,
  AnalystSettings,
  AnalystSettingsUpdate,
  AnalystUsage
} from './types';

/**
 * The analyst's settings as assistant-service serves them, at `baseUrl`: its own API, or the part of admin-service's
 * that forwards to it. The session rides the shared `access_token` cookie, and the administrator role is checked on
 * every call there: what is hidden from anyone else here is a courtesy, not the protection.
 */
export function createAnalystService(baseUrl: () => string) {
  const api = createApiClient({ baseUrl });
  return {
    capabilities: async (): Promise<AnalystCapabilities> =>
      unwrap(await api.get<ApiResponse<AnalystCapabilities>>('/capabilities')),

    settings: async (): Promise<AnalystSettings> =>
      unwrap(await api.get<ApiResponse<AnalystSettings>>('/settings/assistant')),

    models: async (provider: AnalystProviderId): Promise<AnalystModels> =>
      unwrap(await api.get<ApiResponse<AnalystModels>>(`/settings/assistant/models?provider=${provider}`)),

    save: async (update: AnalystSettingsUpdate): Promise<AnalystSettings> =>
      unwrap(await api.put<ApiResponse<AnalystSettings>>('/settings/assistant', update)),

    saveKey: async (provider: AnalystProviderId, key: string): Promise<AnalystSettings> =>
      unwrap(await api.put<ApiResponse<AnalystSettings>>(`/settings/assistant/keys/${provider}`, { key })),

    usage: async (days: number): Promise<AnalystUsage> =>
      unwrap(await api.get<ApiResponse<AnalystUsage>>(`/settings/assistant/usage?days=${days}`)),

    savePrices: async (prices: AnalystPriceTable): Promise<AnalystPriceTable> =>
      unwrap(await api.put<ApiResponse<AnalystPriceTable>>('/settings/assistant/prices', prices)),

    backfillPrices: async (): Promise<AnalystBackfillResult> =>
      unwrap(await api.post<ApiResponse<AnalystBackfillResult>>('/settings/assistant/prices/backfill')),

    refreshPrices: async (): Promise<AnalystPriceRefreshResult> =>
      unwrap(await api.post<ApiResponse<AnalystPriceRefreshResult>>('/settings/assistant/prices/refresh')),

    removeKey: async (provider: AnalystProviderId): Promise<AnalystSettings> =>
      unwrap(await api.delete<ApiResponse<AnalystSettings>>(`/settings/assistant/keys/${provider}`))
  };
}

export type AnalystService = ReturnType<typeof createAnalystService>;
