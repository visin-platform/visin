import { assertRequiredEnv, connectDb, logger, serve, startSweeper } from '@visin/backend-core';
import { createApp } from './app';
import { stallSilentTrainings } from './services/trainingHeartbeatService';
import { verifyPendingModels } from './services/modelVerificationService';
import { recoverSampleBatches } from './services/runSampleService';
import { purgeExpiredTrash } from './services/purgeService';

// JWT_SECRET verifies user sessions; FILE_SERVICE_API_KEY authenticates every
// dataset-image/visualization storage call; INTERNAL_SERVICE_TOKEN gates
// /internal/*, which auth-service calls when issuing a project-limited API key; AUTH_SERVICE_URL is where
// owners' names and avatars are asked for (best effort: a list is shown without them if it cannot answer).
assertRequiredEnv(['MONGODB_URI', 'JWT_SECRET', 'FILE_SERVICE_API_KEY', 'INTERNAL_SERVICE_TOKEN', 'AUTH_SERVICE_URL']);

const PORT = process.env.PORT || 4010;

// Connect before binding the port: every route needs Mongo, so a service that
// can't reach it has nothing to serve, and listening anyway would pass the
// health check while failing every request. Exiting hands recovery to the
// container restart policy.
connectDb({ serviceName: 'vision-service' })
  .then(() => {
    // Projects and trainings trashed more than 30 days ago are deleted: hourly, and once now.
    const trashSweeper = startSweeper({
      name: 'vision-trash-purge',
      run: async () => void (await purgeExpiredTrash())
    });
    const runSweeper = startSweeper({
      name: 'vision-stalled-runs',
      everyMs: 60_000,
      run: async () => void (await stallSilentTrainings())
    });
    // Reads the stored models whose verification never finished (a restart, a worker that died holding a lease).
    const modelSweeper = startSweeper({
      name: 'vision-model-verify',
      everyMs: 60_000,
      run: async () => void (await verifyPendingModels())
    });
    const sampleSweeper = startSweeper({ name: 'vision-sample-recovery', everyMs: 60_000, run: recoverSampleBatches });
    serve(createApp(), {
      port: PORT,
      serviceName: 'vision-service',
      onShutdown: async () => {
        await trashSweeper.stop();
        await runSweeper.stop();
        await modelSweeper.stop();
        await sampleSweeper.stop();
      }
    });
  })
  .catch((err: Error) => {
    logger.error('Failed to start vision-service', { error: err.message, stack: err.stack });
    process.exit(1);
  });
