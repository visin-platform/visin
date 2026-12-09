import { useMemo } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getDataset,
  getHubInfo,
  listDatasets,
  listItems,
  listLicenses,
  listMyGroups,
  type Dataset,
  type DatasetSource
} from '../services/datasetService';
import { startUpload } from '../services/datasetUploads';
import { modelService } from '../services/modelService';
import { queryKeys } from './keys';

/** One dataset, read again every few seconds while `busy` says the server is still working on it. */
export const useDataset = (id: string, busy: (dataset?: Dataset) => boolean) =>
  useQuery({
    queryKey: queryKeys.dataset(id),
    queryFn: () => getDataset(id),
    enabled: Boolean(id),
    refetchInterval: (query) => (busy(query.state.data) ? 3000 : false)
  });

export const useDatasetList = (search: string, owner: string, page: number, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.datasets(search, owner, page),
    queryFn: () => listDatasets({ search: search || undefined, owner: owner || undefined, page, limit }),
    placeholderData: keepPreviousData,
    enabled
  });

/** The groups the viewer can own a dataset through. */
export const useDatasetGroups = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.datasetGroups(), queryFn: listMyGroups, enabled });

export const useDatasetLicenses = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.datasetLicenses(), queryFn: listLicenses, enabled, staleTime: Infinity });

export const useDatasetImages = (
  datasetId: string,
  group: string | undefined,
  search: string,
  page: number,
  limit: number
) =>
  useQuery({
    queryKey: queryKeys.datasetItems(datasetId, group, search, page),
    queryFn: () => listItems(datasetId, { kind: 'image', group, search: search || undefined, page, limit }),
    placeholderData: keepPreviousData,
    // Signed URLs last an hour; refetch well before a long-open page goes blank.
    staleTime: 30 * 60 * 1000
  });

/** Every file that shares one stem: an image and what annotates it. */
export const useDatasetStem = (datasetId: string, stem: string | undefined) =>
  useQuery({
    queryKey: queryKeys.datasetStem(datasetId, stem),
    queryFn: () => listItems(datasetId, { stem: stem!, limit: 200 }),
    enabled: stem !== undefined
  });

export const useDatasetHubInfo = (datasetId: string, source: Pick<DatasetSource, 'repo' | 'revision'>) =>
  useQuery({
    queryKey: queryKeys.datasetHub(datasetId, source.repo, source.revision),
    queryFn: () => getHubInfo(datasetId),
    retry: false
  });

export const useDatasetHasModels = (datasetId: string) =>
  useQuery({
    queryKey: queryKeys.modelRegistry('dataset-has-models', datasetId),
    queryFn: () => modelService.list({ datasetId, page: 1, limit: 1 })
  });

/** What a page does to the cached datasets after changing one itself. */
export function useDatasetCache() {
  const queryClient = useQueryClient();
  return useMemo(
    () => ({
      put: (dataset: Dataset) => queryClient.setQueryData(queryKeys.dataset(dataset._id), dataset),
      refreshList: () => queryClient.invalidateQueries({ queryKey: queryKeys.datasets() }),
      refreshItems: (id: string) => queryClient.invalidateQueries({ queryKey: queryKeys.datasetItems(id) }),
      upload: (dataset: Pick<Dataset, '_id' | 'name'>, file: File) => startUpload(dataset, file, queryClient)
    }),
    [queryClient]
  );
}
