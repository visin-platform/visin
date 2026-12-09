import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { exploreApi, type Pagination, type PublicFinding } from '../services/exploreApi';
import { queryKeys } from './keys';

const nextPage = (last: { pagination: Pagination }) =>
  last.pagination.page < last.pagination.pages ? last.pagination.page + 1 : undefined;

export const useExploreProjects = (
  search: string,
  sort: Parameters<typeof exploreApi.publicProjects>[0]['sort'],
  limit: number,
  enabled: boolean
) =>
  useInfiniteQuery({
    queryKey: queryKeys.explore('projects', search, sort),
    queryFn: ({ pageParam }) => exploreApi.publicProjects({ search, sort, page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled
  });

export const useExploreDatasets = (search: string, limit: number, enabled: boolean) =>
  useInfiniteQuery({
    queryKey: queryKeys.explore('datasets', search),
    queryFn: ({ pageParam }) => exploreApi.publicDatasets({ search, page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled
  });

export const useExploreModels = (search: string, limit: number, enabled: boolean) =>
  useInfiniteQuery({
    queryKey: queryKeys.explore('models', search),
    queryFn: ({ pageParam }) => exploreApi.publicModels({ search, page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled
  });

export const useExploreLeaderboard = (limit: number, enabled: boolean) =>
  useQuery({ queryKey: queryKeys.explore('leaderboard'), queryFn: () => exploreApi.leaderboard(limit), enabled });

/** The newest public findings. `select` reads them in another shape, from the same cached rows. */
export const usePublicFindings = <T = PublicFinding[]>(
  limit: number,
  enabled: boolean,
  select?: (rows: PublicFinding[]) => T
) =>
  useQuery({
    queryKey: queryKeys.explore('findings'),
    queryFn: () => exploreApi.publicFindings(limit),
    enabled,
    select
  });
