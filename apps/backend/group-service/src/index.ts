import { assertRequiredEnv, connectDb, logger, serve } from '@visin/backend-core';
import { createApp } from './app';

// Without INTERNAL_SERVICE_TOKEN every /api/groups route reachable by another
// service 500s at request time instead of failing here.
assertRequiredEnv(['MONGODB_URI', 'JWT_SECRET', 'INTERNAL_SERVICE_TOKEN']);

const PORT = process.env.PORT || 5006;

// Connect before binding the port: every route needs Mongo, so a service that
// can't reach it has nothing to serve, and listening anyway would pass the
// health check while failing every request. Exiting hands recovery to the
// container restart policy.
connectDb({ serviceName: 'group-service' })
  .then(() => {
    serve(createApp(), { port: PORT, serviceName: 'group-service' });
  })
  .catch((err: Error) => {
    logger.error('Failed to start group-service', { error: err.message, stack: err.stack });
    process.exit(1);
  });
