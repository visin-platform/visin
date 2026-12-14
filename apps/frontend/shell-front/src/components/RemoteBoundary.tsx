import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Alert, AlertTitle, Button } from '@mui/material';
import { usePageTitle } from '@visin/frontend-core';

interface RemoteBoundaryProps {
  appTitle: string;
  onRetry: () => void;
  children: ReactNode;
}

interface RemoteBoundaryState {
  error: Error | null;
}

function RemoteFailure({ appTitle, error, onRetry }: Omit<RemoteBoundaryProps, 'children'> & { error: Error }) {
  usePageTitle(`${appTitle} unavailable · Visin`);
  return (
    <Alert
      severity="error"
      action={
        <Button color="inherit" size="small" onClick={onRetry}>
          Retry
        </Button>
      }
    >
      <AlertTitle component="h2">{appTitle} is unavailable right now.</AlertTitle>
      {error.message}
    </Alert>
  );
}

/**
 * Keeps one app's failure inside the content area. Each app is its own
 * deployment, so one being down or mid-deploy is an expected state rather than
 * a bug — the menu, and every other app, has to keep working through it.
 */
export class RemoteBoundary extends Component<RemoteBoundaryProps, RemoteBoundaryState> {
  override state: RemoteBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): RemoteBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`${this.props.appTitle} failed to render`, error, info.componentStack);
    if (window.__visinObservabilityV1?.faro) {
      void import('@visin/frontend-core/observability')
        .then(({ reportFrontendError }) => {
          reportFrontendError(error);
        })
        .catch(() => {
          /* Error recovery is independent of telemetry. */
        });
    }
  }

  override render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }
    return <RemoteFailure appTitle={this.props.appTitle} error={error} onRetry={this.props.onRetry} />;
  }
}
