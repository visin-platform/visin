import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { assistantProfileApi } from '../services/assistantProfileApi';
import { exploreApi, type OwnerFilter } from '../services/exploreApi';
import { queryKeys } from './keys';

export const usePublicUser = (handle: string) =>
  useQuery({ queryKey: queryKeys.profile(handle), queryFn: () => exploreApi.user(handle) });

export const usePublicGroup = (handle: string) =>
  useQuery({ queryKey: queryKeys.groupProfile(handle), queryFn: () => exploreApi.group(handle) });

export const useOwnerProjects = (owner: OwnerFilter, cacheKey: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.profile(cacheKey, 'projects'),
    queryFn: () => exploreApi.projects(owner),
    enabled
  });

/** The server pages public datasets of this owner, so the count is the real one. */
export const useOwnerDatasets = (owner: OwnerFilter, cacheKey: string, limit: number, enabled: boolean) =>
  useInfiniteQuery({
    queryKey: queryKeys.profile(cacheKey, 'datasets'),
    queryFn: ({ pageParam }) => exploreApi.publicDatasets({ page: pageParam, limit }, owner),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined),
    enabled
  });

export const useOwnerPapers = (owner: OwnerFilter, cacheKey: string, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.profile(cacheKey, 'papers'),
    queryFn: () => exploreApi.publicPapers({ user: owner.user, page: 1, limit }),
    enabled
  });

export const useOwnerActivity = (owner: OwnerFilter, cacheKey: string) =>
  useQuery({
    queryKey: queryKeys.profile(cacheKey, 'activity'),
    queryFn: () => exploreApi.activity(owner)
  });

/** The assistants this viewer may edit. */
export const useManagedAssistants = (viewerId: string) =>
  useQuery({
    queryKey: queryKeys.managedAssistants(viewerId),
    queryFn: () => assistantProfileApi.list(),
    retry: false
  });
