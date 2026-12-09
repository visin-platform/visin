import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

export type Settings = {
  enabled: boolean;
  dailyRequestLimit: number;
  dailyTokenLimit: number;
  guestEnabled: boolean;
  guestSessionRequests: number;
  guestNetworkRequests: number;
  guestGlobalRequests: number;
  guestDailyBudgetMicros: number;
  guestMonthlyBudgetMicros: number;
  guestGreeting: string;
  guestExamples: string[];
  guestAnswerWords: number;
  guestToolRounds: number;
  guestToolResultBytes: number;
};
export type UserSettings = Partial<Pick<Settings, 'enabled' | 'dailyRequestLimit' | 'dailyTokenLimit'>>;
export interface HistoryEntry {
  actorId: string;
  at: string;
  reason: string;
  before?: Partial<Settings>;
}
/** Which of the deployment's guest settings exist (never their values). */
export interface GuestSetup {
  botCheck: boolean;
  networkSecret: boolean;
  trustedProxy: boolean;
  visionService: boolean;
}
export interface GlobalPolicy {
  id: 'global';
  revision: number;
  settings: Settings;
  guestSetup?: GuestSetup;
  history: HistoryEntry[];
}
export interface UserPolicy {
  id: string;
  revision: number;
  settings: UserSettings;
  inherited: Settings;
  effective: Settings;
  history: HistoryEntry[];
}
export type Policy = GlobalPolicy | UserPolicy;

const policyPath = (id: string) => `/vivi/admin/policies${id === 'global' ? '' : `/${id}`}`;

/** The global Vivi policy (`id` is "global"), or what one account overrides. */
export const usePolicy = (id: string) =>
  useQuery({ queryKey: queryKeys.adminPolicy(id), queryFn: () => admin<Policy>(policyPath(id)) });

export function useSavePolicy(policy: Policy, onSaved: () => void) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (body: { settings: Partial<Settings>; reason: string }) =>
      admin<Policy>(policyPath(policy.id), 'PUT', { revision: policy.revision, ...body }),
    onSuccess: (saved) => {
      cache.setQueryData(queryKeys.adminPolicy(policy.id), saved);
      onSaved();
    }
  });
}
