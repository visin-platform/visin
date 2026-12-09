import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { comparisonService } from '../services/comparisonService';
import { trainingService } from '../services/trainingService';
import { queryKeys } from './keys';

export const useProjectComparisons = (projectId: string) =>
  useQuery({
    queryKey: queryKeys.projectComparisons(projectId),
    queryFn: () => comparisonService.getComparisons({ projectId })
  });

/** Every run of a project, to pick the ones a comparison holds. */
export const useComparableTrainings = (projectId: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.projectTrainingsList(projectId),
    queryFn: () => trainingService.getTrainings({ projectId, limit: 1000 }),
    enabled
  });

type NewComparison = Parameters<typeof comparisonService.createComparison>[0];

/** Creates a comparison, or saves the one `id` names. */
export function useSaveComparison(projectId: string, onSaved: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, projectId: createIn, ...fields }: NewComparison & { id?: string }) =>
      id
        ? comparisonService.updateComparison(id, fields)
        : comparisonService.createComparison({ ...fields, projectId: createIn }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projectComparisons(projectId) });
      onSaved();
    }
  });
}

export function useDeleteProjectComparison(
  projectId: string,
  { onSuccess, onError }: { onSuccess: () => void; onError: () => void }
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => comparisonService.deleteComparison(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projectComparisons(projectId) });
      onSuccess();
    },
    onError
  });
}

/** Saves the picked runs as a comparison of the project, and hands back what was made so it can be opened. */
export function useCompareTrainings(projectId: string, onCreated: (uuid: string) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, itemIds }: { name: string; itemIds: string[] }) =>
      comparisonService.createComparison({ name, type: 'trainings', itemIds, projectId }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projectComparisons(projectId) });
      onCreated(response.data.uuid);
    }
  });
}

export const useComparison = (uuid: string | undefined) =>
  useQuery({
    queryKey: queryKeys.comparison(uuid),
    queryFn: () => comparisonService.getComparisonByUuid(uuid!),
    enabled: Boolean(uuid)
  });
