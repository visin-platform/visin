import { useMemo, type ReactNode } from 'react';
import { ObservabilityGate } from '@visin/frontend-core';
import { useConfig } from '../config/ConfigProvider';
import { TELEMETRY_ROUTE_SEGMENTS } from '../telemetryRoutes';

/** The optional SDK is downloaded only when a collector is configured. */
export function ObservabilityBootstrap({ children }: { children: ReactNode }) {
  const config = useConfig();
  const start = useMemo(() => {
    if (!config.FARO_COLLECTOR_URL) return undefined;
    return async () => {
      const { initializeFrontendObservability } = await import('@visin/frontend-core/observability');
      await initializeFrontendObservability({
        collectorUrl: config.FARO_COLLECTOR_URL,
        app: 'shell-front',
        environment: import.meta.env.DEV ? 'development' : 'production',
        // The image's release, baked in at build so it names the code actually running
        // (an unchanged service is re-tagged, not rebuilt). Source maps are matched by it.
        version: __APP_VERSION__,
        routeSegments: TELEMETRY_ROUTE_SEGMENTS,
        apiUrls: {
          auth: config.AUTH_SERVICE_URL,
          vision: config.VISION_API_URL,
          dataset: config.DATASET_API_URL,
          label: config.LABEL_SERVICE_URL,
          group: config.GROUP_SERVICE_URL,
          chat: config.CHAT_SERVICE_URL,
          assistant: config.ASSISTANT_SERVICE_URL,
          admin: config.ADMIN_SERVICE_URL
        }
      });
    };
  }, [config]);
  return <ObservabilityGate start={start}>{children}</ObservabilityGate>;
}
