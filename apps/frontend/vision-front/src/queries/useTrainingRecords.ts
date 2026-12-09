import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { epochService, type UploadEpochData } from '../services/epochService';
import { listRunSamples, type RunSampleQuery } from '../services/runSampleService';
import { trainingService } from '../services/trainingService';
import { queryKeys } from './keys';

/** The run a result's checkpoint came from, for the links it made. */
export const useCheckpointRun = (trainingId: string | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.training(trainingId),
    queryFn: async () => (await trainingService.getTrainingById(trainingId!)).data,
    enabled
  });

export const useRecentTrainings = (limit: number) =>
  useQuery({ queryKey: queryKeys.trainings({ limit }), queryFn: () => trainingService.getTrainings({ limit }) });

/** The runs of a comparison's project, to change which ones it holds. */
export const useTrainingsToPick = (projectId: string | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.trainingsForEdit(projectId),
    queryFn: () => trainingService.getTrainings({ projectId: projectId!, limit: 1000 }),
    enabled
  });

/** Several runs side by side. */
export const useTrainingComparison = (trainingIds: string[] | undefined) =>
  useQuery({
    queryKey: queryKeys.trainingComparison(trainingIds),
    queryFn: () => trainingService.compareTrainings(trainingIds!),
    enabled: Boolean(trainingIds?.length)
  });

export const useEpochs = (trainingId: string) =>
  useQuery({
    queryKey: queryKeys.epochs(trainingId),
    queryFn: () => epochService.getEpochsByTraining(trainingId, { limit: 1000, sortBy: 'epoch', order: 'asc' }),
    enabled: Boolean(trainingId)
  });

interface Handlers {
  onSuccess: () => void;
  onError: (error: Error) => void;
}

export function useUploadEpoch(trainingId: string, { onSuccess, onError }: Handlers) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UploadEpochData) => epochService.uploadEpoch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.epochs(trainingId) });
      onSuccess();
    },
    onError
  });
}

export function useDeleteEpoch(trainingId: string, { onSuccess, onError }: Handlers) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => epochService.deleteEpoch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.epochs(trainingId) });
      onSuccess();
    },
    onError
  });
}

export const useRunSamples = (
  trainingId: string,
  attrs: RunSampleQuery['attrs'],
  fields: RunSampleQuery['fields'],
  page: number,
  limit: number
) =>
  useQuery({
    queryKey: queryKeys.runSamples(trainingId, attrs, fields, page, limit),
    queryFn: () => listRunSamples(trainingId, { page: page + 1, limit, attrs, fields })
  });
