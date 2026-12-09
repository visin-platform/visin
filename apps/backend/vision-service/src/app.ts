import express from 'express';
import path from 'path';
import {
  createBaseApp,
  errorHandler,
  createHealthCheckHandler,
  STANDARD_CORS_ALLOWED_HEADERS
} from '@visin/backend-core';
import { jsonBody } from './middleware/bodyLimit';
import { identityContextMiddleware } from './middleware/requestIdentityContext';
import { API_ROUTE_GROUPS } from './routes/apiRoutes';
import internalRoutes from './routes/internalRoutes';

/** Compose HTTP concerns; `index.ts` checks the environment, connects the database and starts the sweepers. */
export function createApp() {
  const app = createBaseApp({
    corsMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    corsAllowedHeaders: STANDARD_CORS_ALLOWED_HEADERS,
    corsExposedHeaders: ['Content-Disposition'],
    json: false
  });

  // Ingestion routes carry large result payloads; everything else gets the smaller default (see bodyLimit.ts).
  app.use(jsonBody);

  // Global Middleware
  app.use(identityContextMiddleware);

  app.use('/internal', internalRoutes);

  // Route groups, each behind its own user-API-key guard (see apiRoutes.ts)
  for (const { path: mountPath, guards, router } of API_ROUTE_GROUPS) {
    app.use(mountPath, ...guards, router);
  }

  // Serve OpenAPI docs as static files
  app.use('/api/docs', express.static(path.join(__dirname, '../docs')));

  // Health check endpoint
  app.get('/health', createHealthCheckHandler({ serviceName: 'vision-service' }));

  // Must be mounted last, after all routes
  app.use(errorHandler);
  return app;
}
