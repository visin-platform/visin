import express from 'express';
import path from 'path';
import {
  createBaseApp,
  errorHandler,
  createHealthCheckHandler,
  STANDARD_CORS_ALLOWED_HEADERS
} from '@visin/backend-core';
import projectGroupsRoutes from './routes/projectGroupsRoutes';
import { authenticateToken } from './middleware/authMiddleware';
import groupRoutes from './routes/groupRoutes';
import publicGroupRoutes from './routes/publicGroupRoutes';
import internalGroupRoutes from './routes/internalGroupRoutes';

/** Compose HTTP concerns; `index.ts` checks the environment, connects the database and listens. */
export function createApp() {
  const app = createBaseApp({
    corsAllowedHeaders: STANDARD_CORS_ALLOWED_HEADERS
  });

  // Health check endpoint
  app.get(
    '/health',
    createHealthCheckHandler({
      serviceName: 'group-service',
      description: 'Group collaboration service',
      checkMongo: true
    })
  );

  // Serve OpenAPI docs as static files (before auth middleware)
  app.use('/api/docs', express.static(path.join(__dirname, '../docs')));

  app.use('/api/internal/project-groups', projectGroupsRoutes);
  // Service callers only (names of the groups that own what vision- and dataset-service list).
  app.use('/api/internal/groups', internalGroupRoutes);
  // Anyone: a group's public page, once its owner turns it on. Before authentication on purpose.
  app.use('/api/public', publicGroupRoutes);
  app.use('/api', authenticateToken);
  app.use('/api/groups', groupRoutes);

  // Must be mounted last, after all routes
  app.use(errorHandler);
  return app;
}
