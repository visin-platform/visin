import { createBaseApp, errorHandler, createHealthCheckHandler } from '@visin/backend-core';
import routes from './routes/routes';

/** Compose HTTP concerns; `index.ts` checks the environment, connects the database and listens. */
export function createApp() {
  // No blanket express.json() here: upload routes stream raw binary bodies
  // directly in their controllers, so JSON parsing is applied per-route (in
  // routes.ts) only on the handful of endpoints that actually expect a JSON
  // body — a global path-guessing middleware previously skipped JSON parsing
  // for any PUT under '/internal/files/', which also unintentionally matched
  // PUT /internal/files/folder and silently dropped its request body.
  const app = createBaseApp({ json: false });

  // Health check
  app.get('/health', createHealthCheckHandler({ serviceName: 'file-service', checkMongo: true }));

  // All file routes
  app.use('/', routes);

  // Must be mounted last, after all routes
  app.use(errorHandler);
  return app;
}
