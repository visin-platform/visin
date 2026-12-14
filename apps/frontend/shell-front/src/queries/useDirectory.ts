import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { exploreApi } from '../services/exploreApi';
import { queryKeys } from './keys';

export const useDirectoryPeople = (page: number, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.directory('people', page),
    queryFn: () => exploreApi.directoryPeople(page, limit),
    placeholderData: keepPreviousData,
    enabled
  });

export const useDirectoryGroups = (page: number, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.directory('groups', page),
    queryFn: () => exploreApi.directoryGroups(page, limit),
    placeholderData: keepPreviousData,
    enabled
  });
