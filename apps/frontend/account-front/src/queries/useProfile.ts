import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import type { User } from '../types';
import { sessionKeys } from './useSessions';

export const profileKeys = {
  mine: ['profile', 'mine'] as const
};

export const useProfile = () => useQuery({ queryKey: profileKeys.mine, queryFn: authService.getProfile });

/** What the profile page does to the cached account after changing it itself. */
export function useProfileCache() {
  const queryClient = useQueryClient();
  const update = (change: (current: User | null) => User | null) =>
    queryClient.setQueryData<User | null>(profileKeys.mine, (current) => change(current ?? null));
  /** A password change signs every other device out, so the sessions are read again. */
  const passwordSet = () => {
    update((current) => (current ? { ...current, hasPassword: true } : current));
    queryClient.invalidateQueries({ queryKey: sessionKeys.mine });
  };
  return { update, passwordSet };
}
