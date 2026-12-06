import { createApiClient, unwrap } from '@visin/frontend-core';
import { getGlobalConfig } from '../config/ConfigProvider';
import { ApiResponse } from '../types';
import {
  AnalystCapabilities,
  AnalystBackfillResult,
  AnalystModels,
  AnalystPriceRefreshResult,
  AnalystPriceTable,
  AnalystProviderId,
  AnalystSettings,
  AnalystSettingsUpdate,
  AnalystUsage
} from '../types/analyst';

/**
 * The analyst's settings live on assistant-service, which Admin reaches through admin-service. The session rides the shared
 * `access_token` cookie, and assistant-service checks the administrator role itself on every call: what is hidden
 * from anyone else here is a courtesy, not the protection.
 */
const adminApi = createApiClient({
  baseUrl: () => `${(getGlobalConfig().ADMIN_SERVICE_URL || '').replace(/\/$/, '')}/api/admin/vivi`
});

export const analystService = {
  capabilities: async (): Promise<AnalystCapabilities> =>
    unwrap(await adminApi.get<ApiResponse<AnalystCapabilities>>('/capabilities')),

  settings: async (): Promise<AnalystSettings> =>
    unwrap(await adminApi.get<ApiResponse<AnalystSettings>>('/settings/assistant')),

  models: async (provider: AnalystProviderId): Promise<AnalystModels> =>
    unwrap(await adminApi.get<ApiResponse<AnalystModels>>(`/settings/assistant/models?provider=${provider}`)),

  save: async (update: AnalystSettingsUpdate): Promise<AnalystSettings> =>
    unwrap(await adminApi.put<ApiResponse<AnalystSettings>>('/settings/assistant', update)),

  saveKey: async (provider: AnalystProviderId, key: string): Promise<AnalystSettings> =>
    unwrap(await adminApi.put<ApiResponse<AnalystSettings>>(`/settings/assistant/keys/${provider}`, { key })),

  usage: async (days: number): Promise<AnalystUsage> =>
    unwrap(await adminApi.get<ApiResponse<AnalystUsage>>(`/settings/assistant/usage?days=${days}`)),

  savePrices: async (prices: AnalystPriceTable): Promise<AnalystPriceTable> =>
    unwrap(await adminApi.put<ApiResponse<AnalystPriceTable>>('/settings/assistant/prices', prices)),

  backfillPrices: async (): Promise<AnalystBackfillResult> =>
    unwrap(await adminApi.post<ApiResponse<AnalystBackfillResult>>('/settings/assistant/prices/backfill')),

  refreshPrices: async (): Promise<AnalystPriceRefreshResult> =>
    unwrap(await adminApi.post<ApiResponse<AnalystPriceRefreshResult>>('/settings/assistant/prices/refresh')),

  removeKey: async (provider: AnalystProviderId): Promise<AnalystSettings> =>
    unwrap(await adminApi.delete<ApiResponse<AnalystSettings>>(`/settings/assistant/keys/${provider}`))
};
