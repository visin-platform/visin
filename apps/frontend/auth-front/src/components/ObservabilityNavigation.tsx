import { ObservabilityPageViews } from '@visin/frontend-core';
import { useConfig } from '../config/ConfigProvider';

const load = () => import('@visin/frontend-core/observability');

/** Page views for the sign-in app, which runs on its own origin, outside the shell. */
export function ObservabilityNavigation() {
  const { FARO_COLLECTOR_URL } = useConfig();
  return <ObservabilityPageViews load={FARO_COLLECTOR_URL ? load : undefined} />;
}
