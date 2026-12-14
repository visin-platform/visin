import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

export interface User {
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
  status?: string;
  adminRevision?: number;
  lastLoginAt?: string;
  /** the account's last request, signed in or through a key or connector */
  lastActiveAt?: string;
  /** when it last signed in */
  lastSignInAt?: string;
  history?: { actorId: string; at: string; reason: string }[];
}
export interface Credential {
  _id: string;
  name?: string;
  method?: string;
  createdAt: string;
  revokedAt?: string;
  lastSeenAt?: string;
}
export type UserOrder = 'new' | 'active';

export const useUsers = (search: string, page: number, order: UserOrder) =>
  useQuery({
    queryKey: queryKeys.adminUsers(search, page, order),
    placeholderData: keepPreviousData,
    queryFn: () =>
      admin<{ users: User[]; total: number; pageSize: number }>(
        `/users?page=${page}${search ? `&q=${encodeURIComponent(search)}` : ''}${order === 'active' ? '&sort=active' : ''}`
      )
  });

/** Reads the list again, after an account on it was changed or added. */
export function useRefreshUsers() {
  const cache = useQueryClient();
  return () => void cache.invalidateQueries({ queryKey: queryKeys.adminUsers() });
}

export const useUser = (id: string) =>
  useQuery({ queryKey: queryKeys.adminUser(id), queryFn: () => admin<User>(`/users/${id}`) });

/** The account a link names, if it names one at all; one that cannot be opened is not asked for again. */
export const useLinkedUser = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.adminUser(id),
    queryFn: () => admin<User>(`/users/${id}`),
    enabled: Boolean(id && /^[a-f\d]{24}$/i.test(id)),
    retry: false
  });

export const useUserSessions = (id: string) =>
  useQuery({
    queryKey: queryKeys.adminSessions(id),
    queryFn: () => admin<Credential[]>(`/users/${id}/sessions`)
  });

export const useUserKeys = (id: string) =>
  useQuery({
    queryKey: queryKeys.adminKeys(id),
    queryFn: () => admin<Credential[]>(`/users/${id}/keys`)
  });

export const useUserMemberships = (id: string) =>
  useQuery({
    queryKey: queryKeys.adminMemberships(id),
    queryFn: () => admin<{ _id: string; name: string; members: { role: string }[] }[]>(`/users/${id}/memberships`)
  });

export const useRecoveryToken = (id: string, onToken: (token: string) => void) =>
  useMutation({
    mutationFn: (reason: string) => admin<{ token: string }>(`/users/${id}/password`, 'POST', { reason }),
    onSuccess: (data) => onToken(data.token)
  });

export const useSaveUser = (id: string, onSaved: () => void) =>
  useMutation({
    mutationFn: (changes: Record<string, unknown>) => admin(`/users/${id}`, 'PUT', changes),
    onSuccess: onSaved
  });

/** Ends a session or a key, or all of them, as the path and method say. */
export function useRevokeCredential(id: string) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ path, method }: { path: string; method: string }) => admin(path, method),
    onSuccess: () => {
      void cache.invalidateQueries({ queryKey: queryKeys.adminSessions(id) });
      void cache.invalidateQueries({ queryKey: queryKeys.adminKeys(id) });
    }
  });
}

export const useCreateUser = (onCreated: () => void) =>
  useMutation({
    mutationFn: (account: { email: string; password: string }) => admin('/users', 'POST', account),
    onSuccess: onCreated
  });
