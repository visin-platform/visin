import type { ReactNode } from 'react';
import { Alert, Button } from '@mui/material';
import { errorMessage } from '../../errorMessage';
import { Loader } from '../Loader';

export interface QueryStateProps<T> {
  /** A React Query result, or anything shaped like one. */
  query: { data: T | undefined; error: unknown };
  /** Shown during the first load; by default a spinner. */
  loading?: ReactNode;
  /** What stands in when there is nothing to show, usually an `EmptyState`. */
  empty?: ReactNode;
  /** Whether `data` is nothing to show; by default, an empty list. */
  isEmpty?: (data: T) => boolean;
  /** What to say when the failure has no words of its own. */
  errorText?: string;
  /** Offers a Retry button beside the error. */
  onRetry?: () => void;
  /**
   * Draws the failure itself, for a place where an alert would shout: a quiet section of a feed. Gets the words
   * `errorText` would otherwise show.
   */
  renderError?: (message: string) => ReactNode;
  children: (data: T) => ReactNode;
}

const emptyList = (data: unknown): boolean => Array.isArray(data) && data.length === 0;

/**
 * The loading, failed and empty states of one query, so a page writes only what
 * it shows once there is data. Data already on screen stays there when a later
 * refetch fails.
 */
export function QueryState<T>({
  query,
  loading,
  empty,
  isEmpty = emptyList,
  errorText = 'This could not be loaded.',
  onRetry,
  renderError,
  children
}: QueryStateProps<T>) {
  if (query.data === undefined) {
    if (query.error) {
      const message = errorMessage(query.error, errorText);
      if (renderError) return <>{renderError(message)}</>;
      return (
        <Alert
          severity="error"
          action={
            onRetry && (
              <Button color="inherit" size="small" onClick={onRetry}>
                Retry
              </Button>
            )
          }
        >
          {message}
        </Alert>
      );
    }
    return <>{loading ?? <Loader fullHeight={false} />}</>;
  }
  if (empty !== undefined && isEmpty(query.data)) return <>{empty}</>;
  return <>{children(query.data)}</>;
}
