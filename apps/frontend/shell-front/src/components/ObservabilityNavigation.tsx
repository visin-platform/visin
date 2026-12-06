import { ObservabilityPageViews } from '@visin/frontend-core';
import { useConfig } from '../config/ConfigProvider';

const load = () => import('@visin/frontend-core/observability');

/** The shell owns navigation events, including routes rendered by remotes. */
export function ObservabilityNavigation() {
  const { FARO_COLLECTOR_URL } = useConfig();
  return <ObservabilityPageViews load={FARO_COLLECTOR_URL ? load : undefined} />;
}
