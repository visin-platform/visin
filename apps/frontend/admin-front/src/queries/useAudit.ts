import { useInfiniteQuery } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

export interface AuditEntry {
  _id: string;
  actorId: string;
  method: string;
  path: string;
  status: 'pending' | 'completed' | 'rejected' | 'uncertain';
  responseStatus?: number;
  createdAt: string;
}
interface AuditPage {
  entries: AuditEntry[];
  nextBefore?: string;
}

/** Every administrator write, newest first, fifty at a time. */
export const useAudit = () =>
  useInfiniteQuery({
    queryKey: queryKeys.adminAudit(),
    queryFn: ({ pageParam }) =>
      admin<AuditPage>(`/audit?limit=50${pageParam ? `&before=${encodeURIComponent(pageParam)}` : ''}`),
    initialPageParam: '',
    getNextPageParam: (last) => last.nextBefore
  });
