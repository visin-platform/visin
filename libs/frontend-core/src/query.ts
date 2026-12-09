import { QueryClient, type DefaultOptions } from '@tanstack/react-query';

/**
 * A front's app-wide React Query client. Make it once, at module scope, so the
 * cache survives shell-front navigating out of the app and back in. Pass only
 * what the front must do differently.
 */
export function createAppQueryClient(queries: DefaultOptions['queries'] = {}): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1, staleTime: 30_000, ...queries } }
  });
}
