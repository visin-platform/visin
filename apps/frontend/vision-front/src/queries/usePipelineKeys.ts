import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiKeyService } from '../services/apiKeyService';
import { queryKeys } from './keys';

export const usePipelineKeys = (projectId: string) =>
  useQuery({
    queryKey: queryKeys.pipelineKeys(projectId),
    queryFn: () => apiKeyService.listForProject(projectId)
  });

export function useCreatePipelineKey(projectId: string, onCreated: (token: string) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ name, expiresInDays }: { name: string; expiresInDays?: number }) =>
      apiKeyService.createPipelineKey(projectId, name, expiresInDays),
    onSuccess: ({ token }) => {
      onCreated(token);
      queryClient.invalidateQueries({ queryKey: queryKeys.pipelineKeys(projectId) });
    }
  });
}

export function useRevokePipelineKey(projectId: string, onRevoked: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiKeyService.revoke(id),
    onSuccess: () => {
      onRevoked();
      queryClient.invalidateQueries({ queryKey: queryKeys.pipelineKeys(projectId) });
    }
  });
}
