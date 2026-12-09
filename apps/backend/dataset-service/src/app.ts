import express from 'express';
import path from 'path';
import {
  createBaseApp,
  createHealthCheckHandler,
  errorHandler,
  STANDARD_CORS_ALLOWED_HEADERS
} from '@visin/backend-core';
import { datasetApiGuards } from './apiGuards';
import datasetRoutes from './routes/datasetRoutes';
import internalRoutes from './routes/internalRoutes';

/** Compose HTTP concerns; `index.ts` checks the environment, connects the database and starts the workers. */
export function createApp() {
  const app = createBaseApp({
    corsMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    corsAllowedHeaders: STANDARD_CORS_ALLOWED_HEADERS,
    json: false
  });
  app.use(express.json({ limit: '1mb' }));

  app.get(
    '/health',
    createHealthCheckHandler({
      serviceName: 'dataset-service',
      description: 'Datasets: zip upload, import, images',
      checkMongo: true
    })
  );

  app.use('/internal', internalRoutes);
  app.use('/api/docs', express.static(path.join(__dirname, '../docs')));
  app.use('/api/datasets', ...datasetApiGuards, datasetRoutes);

  // Must be mounted last, after all routes
  app.use(errorHandler);
  return app;
}
