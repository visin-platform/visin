import { useQuery } from '@tanstack/react-query';
import { assistantApi as api } from '../services/assistantApiClient';
import { queryKeys } from './keys';

export interface PublicProject {
  id: string;
  name: string;
  /** The run the visitor's page shows, when it shows exactly one. */
  trainingId?: string;
}

/** Public projects matching a name. `shownAs` keys the answer, which a pasted link has no need of. */
export const useGuestProjects = (search: string, shownAs: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.guestProjects(shownAs),
    queryFn: () => api<{ projects: PublicProject[] }>(`/guest/projects?q=${encodeURIComponent(search)}`),
    enabled,
    staleTime: 60_000,
    retry: false
  });
