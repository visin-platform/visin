import { createAppQueryClient } from '@visin/frontend-core/query';

/**
 * One client for the page's lifetime, used by both entries (standalone
 * `main.tsx` and the federated `RemoteApp`). Created at module scope so the
 * cache survives shell-front navigating out of Account and back in.
 */
export const queryClient = createAppQueryClient();
