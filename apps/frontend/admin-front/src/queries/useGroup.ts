import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

export interface Group {
  id: string;
  name: string;
  revision: number;
  members: { userId: string; role: string }[];
}

export const useGroup = (id: string) =>
  useQuery({
    queryKey: queryKeys.adminGroup(id),
    queryFn: () => admin<Group>(`/groups/${id}`),
    enabled: /^[a-f\d]{24}$/i.test(id),
    retry: false
  });

/** Sets one person's role in a group, or removes them, against the revision on screen. */
export function useChangeMembership(groupId: string, userId: string, onDone: () => void) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ remove, ...change }: { remove: boolean; role: string; reason: string; revision: number }) =>
      admin<Group>(`/memberships/${groupId}/${userId}`, remove ? 'DELETE' : 'PUT', change),
    onSuccess: (group) => {
      cache.setQueryData(queryKeys.adminGroup(groupId), group);
      void cache.invalidateQueries({ queryKey: queryKeys.adminMemberships(userId) });
      onDone();
    }
  });
}
