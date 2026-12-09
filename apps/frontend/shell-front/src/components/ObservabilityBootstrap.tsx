import { useMemo, type ReactNode } from 'react';
import { ObservabilityGate } from '@visin/frontend-core';
import { useConfig } from '../config/ConfigProvider';
import { TELEMETRY_ROUTE_SEGMENTS } from '../config/telemetryRoutes';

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
          auth: config.AUTH_PUBLIC_URL,
          vision: config.VISION_PUBLIC_URL,
          dataset: config.DATASET_PUBLIC_URL,
          label: config.LABEL_PUBLIC_URL,
          group: config.GROUP_PUBLIC_URL,
          chat: config.CHAT_PUBLIC_URL,
          assistant: config.ASSISTANT_PUBLIC_URL,
          admin: config.ADMIN_PUBLIC_URL
        }
      });
    };
  }, [config]);
  return <ObservabilityGate start={start}>{children}</ObservabilityGate>;
}
