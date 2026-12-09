import { useQuery } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

/** Whether admin-service takes this account for a platform administrator: a refusal is the answer, so no retry. */
export const useAdminMe = (userId: string | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.adminMe(userId),
    queryFn: () => admin<{ id: string }>('/me'),
    enabled,
    retry: false
  });
