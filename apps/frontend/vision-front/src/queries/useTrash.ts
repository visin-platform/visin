import { useQuery, useQueryClient } from '@tanstack/react-query';

/** One kind of trash. The caller says what it is keyed by, how it is read and what else holds what comes out of it. */
export const useTrash = <T>(queryKey: readonly unknown[], load: () => Promise<T[]>) =>
  useQuery({ queryKey, queryFn: load });

/** Reads again what a restored or deleted item came out of. */
export function useRefreshTrash(invalidateKey: readonly unknown[]) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: invalidateKey });
}
