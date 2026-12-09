import { assertRequiredEnv, connectDb, logger, serve, startSweeper } from '@visin/backend-core';
import { createApp } from './app';
import { recoverJobLifecycles } from './services/jobLifecycleService';
import { recoverTaskSets } from './services/taskSetService';

// The client modules call requireEnv() lazily, per request — asserting here
// turns a missing setting into a boot failure rather than a 500 mid-labeling.
assertRequiredEnv([
  'MONGODB_URI',
  'JWT_SECRET',
  'INTERNAL_SERVICE_TOKEN',
  'FILE_SERVICE_API_KEY',
  'DATASET_SERVICE_URL'
]);

const PORT = process.env.PORT || 5008;

// Connect before binding the port: every route reads and writes Mongo, so a
// service that can't reach it has nothing to serve. Exiting hands recovery to
// the container restart policy.
connectDb({ serviceName: 'label-service' })
  .then(() => {
    // Separate sweepers: the task-set scan walks every task and label key, and a
    // failure or slow pass there must not hold up job creation/deletion recovery.
    const jobRecovery = startSweeper({
      name: 'label-job-recovery',
      everyMs: 60_000,
      run: async () => void (await recoverJobLifecycles())
    });
    const taskSetRecovery = startSweeper({
      name: 'label-task-set-recovery',
      everyMs: 5 * 60_000,
      run: async () => void (await recoverTaskSets())
    });
    serve(createApp(), {
      port: PORT,
      serviceName: 'label-service',
      onShutdown: async () => {
        await Promise.all([jobRecovery.stop(), taskSetRecovery.stop()]);
      }
    });
  })
  .catch((err: Error) => {
    logger.error('Failed to start label-service', { error: err.message, stack: err.stack });
    process.exit(1);
  });
