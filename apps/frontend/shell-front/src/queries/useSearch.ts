import { useQuery } from '@tanstack/react-query';
import { exploreApi } from '../services/exploreApi';
import { queryKeys } from './keys';

export const usePeopleSearch = (q: string, limit: number, enabled: boolean) =>
  useQuery({ queryKey: queryKeys.search('people', q), queryFn: () => exploreApi.searchPeople(q, limit), enabled });

export const useGroupSearch = (q: string, limit: number, enabled: boolean) =>
  useQuery({ queryKey: queryKeys.search('groups', q), queryFn: () => exploreApi.searchGroups(q, limit), enabled });

export const useProjectSearch = (q: string, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.search('projects', q),
    queryFn: () => exploreApi.publicProjects({ search: q, sort: 'updated', page: 1, limit }),
    enabled
  });

export const useDatasetSearch = (q: string, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.search('datasets', q),
    queryFn: () => exploreApi.publicDatasets({ search: q, page: 1, limit }),
    enabled
  });

export const usePaperSearch = (q: string, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.search('papers', q),
    queryFn: () => exploreApi.publicPapers({ search: q, page: 1, limit }),
    enabled
  });
