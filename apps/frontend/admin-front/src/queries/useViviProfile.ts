import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

export interface PublicProfile {
  assistantId: string;
  name: string;
  handle: string;
  bio: string;
  public: boolean;
}
const PATH = '/vivi/admin/profile';

/** Vivi's public page at /u/:handle. */
export const useViviProfile = () =>
  useQuery({
    queryKey: queryKeys.viviPublicProfile(),
    queryFn: () => admin<PublicProfile>(PATH),
    retry: false,
    refetchOnWindowFocus: false
  });

export function useSaveViviProfile(onSaved: (saved: PublicProfile) => void) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (draft: Omit<PublicProfile, 'assistantId'>) => admin<PublicProfile>(PATH, 'PUT', draft),
    onSuccess: (saved) => {
      cache.setQueryData(queryKeys.viviPublicProfile(), saved);
      onSaved(saved);
    }
  });
}
