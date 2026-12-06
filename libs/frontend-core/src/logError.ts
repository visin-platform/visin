import { ApiError } from './apiClient';

/**
 * A failure the app caught and carried on from: logged, and sent to monitoring where that is running. Without this it
 * is never seen there, since monitoring only catches what nothing else did. A refusal (a 4xx) is an answer rather than
 * a fault, so it is only logged.
 *
 * Monitoring is read from the window rather than imported, so calling this never pulls its SDK into an app's bundle.
 */
export function logError(message: string, error?: unknown): void {
  console.error(message, ...(error === undefined ? [] : [error]));
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return;
  window.__visinObservabilityV1?.faro?.api.pushError(error instanceof Error ? error : new Error(message));
}
