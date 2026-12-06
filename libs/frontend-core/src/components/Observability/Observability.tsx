import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Loader } from '../Loader';

/** A stalled SDK chunk must not hold an application behind a loader. */
const START_TIMEOUT_MS = 3000;

/**
 * Holds the app until monitoring has started, so its first requests are seen, but never for long. `start` loads and
 * initialises the SDK and must be stable across renders; leave it out where no collector is configured.
 */
export function ObservabilityGate({ start, children }: { start?: () => Promise<unknown>; children: ReactNode }) {
  const [ready, setReady] = useState(!start);
  useEffect(() => {
    if (!start) return;
    let active = true;
    const done = () => {
      if (active) setReady(true);
    };
    const timeout = window.setTimeout(done, START_TIMEOUT_MS);
    void start()
      .catch(() => {
        // App operation is independent of telemetry availability.
      })
      .finally(() => {
        window.clearTimeout(timeout);
        done();
      });
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [start]);
  return ready ? children : <Loader />;
}

type PageViewTracker = { trackFrontendPageView: (path: string, key: string) => void };

/**
 * Reports each navigation, inside a router. `load` imports `@visin/frontend-core/observability` and must be stable
 * across renders; leave it out where no collector is configured.
 */
export function ObservabilityPageViews({ load }: { load?: () => Promise<PageViewTracker> }) {
  const { pathname, key } = useLocation();
  useEffect(() => {
    if (!load) return;
    let active = true;
    void load()
      .then(({ trackFrontendPageView }) => {
        if (active) trackFrontendPageView(pathname, key);
      })
      .catch(() => {
        /* Monitoring never interrupts navigation. */
      });
    return () => {
      active = false;
    };
  }, [pathname, key, load]);
  return null;
}
