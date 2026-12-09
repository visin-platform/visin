import {
  createBaseApp,
  errorHandler,
  createHealthCheckHandler,
  authenticateToken,
  optionalAuth,
  STANDARD_CORS_ALLOWED_HEADERS
} from '@visin/backend-core';
import jobRoutes from './routes/jobRoutes';
import taskRoutes from './routes/taskRoutes';
import meRoutes from './routes/meRoutes';
import internalRoutes from './routes/internalRoutes';

/** Compose HTTP concerns; `index.ts` checks the environment, connects the database and starts the sweepers. */
export function createApp() {
  const app = createBaseApp({
    corsAllowedHeaders: STANDARD_CORS_ALLOWED_HEADERS
  });

  // Health check endpoint
  app.get(
    '/health',
    createHealthCheckHandler({
      serviceName: 'label-service',
      description: 'Image labeling service',
      checkMongo: true
    })
  );

  // Job reads enforce group membership or explicit active publication. Writing
  // always requires authentication. `optionalAuth` only attaches `req.user` when a valid cookie is
  // there; the routers that must have one apply `authenticateToken` themselves,
  // per-route in jobs/tasks (mixed) and wholesale here for /me, which has
  // no public surface at all.
  app.use('/internal', internalRoutes);

  app.use('/api', optionalAuth);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/me', authenticateToken, meRoutes);

  // Must be mounted last, after all routes
  app.use(errorHandler);
  return app;
}
