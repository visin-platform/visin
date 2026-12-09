import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { trainingService } from '../services/trainingService';
import { queryKeys } from './keys';

export const useDeletedTrainings = (limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.trainingsDeleted(),
    queryFn: () => trainingService.getDeletedTrainings({ limit }),
    enabled
  });

export function useRestoreTraining() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => trainingService.restoreTraining(id),
    onSuccess: () => {
      // The trash, the training lists and the tags they offer.
      for (const queryKey of [queryKeys.trainingsDeleted(), queryKeys.trainings(), queryKeys.trainingTags()]) {
        queryClient.invalidateQueries({ queryKey });
      }
    }
  });
}
