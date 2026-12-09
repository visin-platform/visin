import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { benchmarkService } from '../services/benchmarkService';
import { queryKeys } from './keys';

/** The latest benchmarks of every run. */
export const useBenchmarks = () =>
  useQuery({
    queryKey: queryKeys.benchmarks(),
    queryFn: () => benchmarkService.getBenchmarks({ page: 1, limit: 100, sortBy: 'timestamp', order: 'desc' })
  });

export const useRunBenchmarks = (training_uuid: string) =>
  useQuery({
    queryKey: queryKeys.benchmarks({ training_uuid }),
    queryFn: () => benchmarkService.getBenchmarks({ training_uuid, sortBy: 'timestamp', order: 'desc' })
  });

/** Whether a run has any benchmark at all, asked without reading them. */
export const useBenchmarkProbe = (training_uuid: string | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.benchmarks({ training_uuid, limit: 1 }),
    queryFn: () => benchmarkService.getBenchmarks({ training_uuid: training_uuid!, limit: 1 }),
    enabled
  });

/** Deletes a benchmark and reads again the list it was in: one run's, or without `run` the one of all runs. */
export function useDeleteBenchmark(
  run: { training_uuid: string } | undefined,
  { onSuccess, onError }: { onSuccess?: () => void; onError: (error: Error) => void }
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => benchmarkService.deleteBenchmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: run ? queryKeys.benchmarks(run) : queryKeys.benchmarks() });
      onSuccess?.();
    },
    onError
  });
}
