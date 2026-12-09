import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { visualizationService } from '../services/visualizationService';
import type {
  ApiResponse,
  Visualization,
  VisualizationSummary,
  VisualizationsGroupedResponse,
  VisualizationsPaginatedResponse
} from '../types';
import { queryKeys } from './keys';

/** A few frames of a project's latest runs, to choose its picture from. */
export const useCoverFrames = (projectId: string, perTraining: number, runs: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.projectCoverFrames(projectId),
    queryFn: async () =>
      (await visualizationService.getVisualizationsByTraining('', {
        projectId,
        includeUrls: true,
        perTraining,
        limit: runs,
        page: 1
      })) as ApiResponse<VisualizationsGroupedResponse>,
    enabled
  });

/** A project's frames, run by run, a page of runs at a time. */
export const useProjectFrames = (projectId: string, type: string, perTraining: number, runs: number) =>
  useInfiniteQuery({
    queryKey: queryKeys.projectVisualizations(projectId, type),
    queryFn: async ({ pageParam }) =>
      (await visualizationService.getVisualizationsByTraining('', {
        projectId,
        includeUrls: true,
        perTraining,
        limit: runs,
        page: pageParam,
        ...(type ? { type } : {})
      })) as ApiResponse<VisualizationsGroupedResponse>,
    initialPageParam: 1,
    getNextPageParam: (last) => {
      const pages = last.data?.pagination;
      return pages && pages.page < pages.pages ? pages.page + 1 : undefined;
    },
    placeholderData: keepPreviousData
  });

/** What each run has to show, by type. */
export const useVisualizationSummary = () =>
  useQuery({
    queryKey: queryKeys.visualizationsSummary(),
    queryFn: () => visualizationService.getVisualizationSummary()
  });

/** The summary rows of the runs a comparison names in the address. */
export const useComparedRuns = (idsParam: string | null, trainingIds: string[]) =>
  useQuery({
    queryKey: queryKeys.visualizationsSummary('compare', idsParam),
    queryFn: async (): Promise<VisualizationSummary[]> => {
      if (!idsParam) {
        throw new Error('No training IDs provided in URL');
      }
      if (trainingIds.length < 2) {
        throw new Error('At least 2 training IDs are required for comparison');
      }
      const rows = new Map((await visualizationService.getVisualizationSummary()).map((row) => [row._id, row]));
      const selected = trainingIds.map((id) => rows.get(id)).filter((row): row is VisualizationSummary => Boolean(row));
      if (selected.length === 0) {
        throw new Error('No trainings found with the provided IDs');
      }
      return selected;
    }
  });

/** One type's images of each compared run, fetched side by side. */
export const useComparedGalleries = (
  idsParam: string | null,
  type: string | null,
  runs: VisualizationSummary[],
  limit: number
) =>
  useQuery({
    queryKey: queryKeys.visualizations('compare', idsParam, type),
    queryFn: async (): Promise<Record<string, Visualization[]>> => {
      const pages = await Promise.all(
        runs.map(async (row) => {
          if (!row.types.some((has) => has.type === type)) return [row._id, []] as const;
          const response = (await visualizationService.getVisualizationsByTraining(row.uuid, {
            type: type!,
            limit,
            includeUrls: true
          })) as VisualizationsPaginatedResponse;
          return [row._id, response.data.visualizations] as const;
        })
      );
      return Object.fromEntries(pages);
    },
    enabled: runs.length > 0 && Boolean(type)
  });

export const useVisualizationsByIds = (ids: string[]) =>
  useQuery({
    queryKey: queryKeys.visualizationsComparison(ids),
    queryFn: async () => {
      const results = await Promise.all(ids.map((id) => visualizationService.getVisualizationByUuid(id)));
      return results.map((result) => result.data);
    },
    enabled: ids.length > 0
  });
