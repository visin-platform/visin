import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AnalystService } from './service';
import type { AnalystPriceTable, AnalystProviderId, AnalystSettings, AnalystSettingsUpdate } from './types';

export const analystKeys = {
  capabilities: ['analyst', 'capabilities'] as const,
  settings: ['analyst', 'settings'] as const,
  models: (provider: AnalystProviderId) => ['analyst', 'models', provider] as const,
  usage: ['analyst', 'usage'] as const
};

/** Whether this person may change the analyst's settings, as the service says. `configured`: there is one to ask. */
export const useAnalystCapabilities = (
  service: AnalystService,
  { userId, configured }: { userId: string | undefined; configured: boolean }
) =>
  useQuery({
    queryKey: [...analystKeys.capabilities, userId],
    queryFn: service.capabilities,
    enabled: configured && !!userId,
    // Whether someone is an administrator rarely changes in a session; a service that is down must not hold up the page.
    staleTime: 5 * 60_000,
    retry: false
  });

export const useAnalystSettings = (service: AnalystService, enabled: boolean) =>
  useQuery({ queryKey: analystKeys.settings, queryFn: service.settings, enabled });

/** What answered questions used in the last `days` days, and what that costs at the prices entered. */
export const useAnalystUsage = (service: AnalystService, days: number, enabled: boolean) =>
  useQuery({
    queryKey: [...analystKeys.usage, days],
    queryFn: () => service.usage(days),
    enabled,
    staleTime: 30_000,
    // Changing the period keeps the last report on screen while the next one loads, rather than blanking the page.
    placeholderData: (previous) => previous
  });

export const useAnalystModels = (service: AnalystService, provider: AnalystProviderId, enabled: boolean) =>
  useQuery({ queryKey: analystKeys.models(provider), queryFn: () => service.models(provider), enabled });

/** What every change touches: the settings as the service now has them, and whether the analyst is ready. */
const useSettingsMutation = <TArgs>(
  mutationFn: (args: TArgs) => Promise<AnalystSettings>,
  keyOf?: (args: TArgs) => AnalystProviderId
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (settings, args) => {
      queryClient.setQueryData(analystKeys.settings, settings);
      // An open chat on the same page (the shell keeps it mounted) reads whether the analyst answers again.
      window.dispatchEvent(new CustomEvent('visin:analyst-settings-changed'));
      // A key changes which models the provider lists.
      if (keyOf) void queryClient.invalidateQueries({ queryKey: analystKeys.models(keyOf(args)) });
      void queryClient.invalidateQueries({ queryKey: analystKeys.capabilities });
    }
  });
};

export const useSaveAnalystSettings = (service: AnalystService) =>
  useSettingsMutation((update: AnalystSettingsUpdate) => service.save(update));

export const useSaveProviderKey = (service: AnalystService) =>
  useSettingsMutation(
    ({ provider, key }: { provider: AnalystProviderId; key: string }) => service.saveKey(provider, key),
    (args) => args.provider
  );

export const useRemoveProviderKey = (service: AnalystService) =>
  useSettingsMutation(
    (provider: AnalystProviderId) => service.removeKey(provider),
    (provider) => provider
  );

/** Saving prices re-prices every window, so every cached report is read again. */
export const useSaveAnalystPrices = (service: AnalystService) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (prices: AnalystPriceTable) => service.savePrices(prices),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: analystKeys.usage })
  });
};

/** Fetches current prices from the price list, for the models that have answered questions. */
export const useRefreshAnalystPrices = (service: AnalystService) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => service.refreshPrices(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: analystKeys.usage })
  });
};

/** Prices answered questions that were asked before their model had a price, at today's price. */
export const useBackfillAnalystPrices = (service: AnalystService) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => service.backfillPrices(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: analystKeys.usage })
  });
};
