import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { modelOutputsService } from '../services/modelOutputsService';
import { modelService } from '../services/modelService';
import type { RegistryQuery } from '../types/modelRegistry';
import { queryKeys } from './keys';

export const useModelRegistry = (query: RegistryQuery) =>
  useQuery({
    queryKey: queryKeys.modelRegistry(query),
    queryFn: () => modelService.list(query),
    placeholderData: (previous) => previous
  });

export const useModelCard = (trainingId: string, repo: string | undefined, epoch: number | undefined) =>
  useQuery({
    queryKey: queryKeys.modelCard(trainingId, repo, epoch),
    queryFn: () => modelService.card(trainingId, { repo, epoch })
  });

export const useModelOutputs = (trainingId: string, modelId: string) =>
  useQuery({
    queryKey: queryKeys.modelOutputs(trainingId, modelId),
    queryFn: () => modelOutputsService.get(trainingId, modelId)
  });

/** Links a demo Space to a published model, or with `null` takes the link off. */
export function useLinkDemo(trainingId: string, modelId: string, onLinked: (space: string | null) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (space: string | null) => modelService.setDemo(trainingId, modelId, space),
    onSuccess: (_models, space) => {
      onLinked(space);
      queryClient.invalidateQueries({ queryKey: queryKeys.training(trainingId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.modelRegistry() });
    }
  });
}
