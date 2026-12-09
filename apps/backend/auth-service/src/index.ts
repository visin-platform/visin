import { assertRequiredEnv, connectDb, logger, serve } from '@visin/backend-core';
import { createApp } from './app';
import { initializeBootstrap } from './services/bootstrapService';

// JWT_SECRET signs every session; INTERNAL_SERVICE_TOKEN gates /auth/internal/*.
// GOOGLE_CLIENT_ID is deliberately NOT required: password sign-in works without
// it, and demanding a Google project just to boot the service would block any
// self-hosted deployment that doesn't want Google in the loop. The Google
// endpoint reports its own absence instead (see googleAuthService).
assertRequiredEnv(['MONGODB_URI', 'JWT_SECRET', 'INTERNAL_SERVICE_TOKEN']);

if (!process.env.GOOGLE_CLIENT_ID) {
  logger.warn('GOOGLE_CLIENT_ID is not set — Google sign-in is disabled, password sign-in still works');
}

// Same reasoning as GOOGLE_CLIENT_ID: this is the secret that encrypts the
// recoverable copy of an API key, and without it /auth/api-keys answers 501
// while every other route works. Requiring it to boot would block a deployment
// that has no interest in API keys at all. Only the service that *issues* keys
// needs it — verifying one runs off a SHA-256 digest.
if (!process.env.API_KEY_ENCRYPTION_SECRET) {
  logger.warn('API_KEY_ENCRYPTION_SECRET is not set — API keys are disabled, everything else works');
}

const PORT = process.env.PORT || 5001;

// Connect before binding the port: every route needs Mongo, so a service that
// can't reach it has nothing to serve, and listening anyway would pass the
// health check while failing every request. Exiting hands recovery to the
// container restart policy.
connectDb({ serviceName: 'auth-service' })
  .then(async () => {
    // Do not serve setup unless MongoDB can enforce its singleton insert.
    await initializeBootstrap();
    serve(createApp(), { port: PORT, serviceName: 'auth-service' });
  })
  .catch((err: Error) => {
    logger.error('Failed to start auth-service', { error: err.message, stack: err.stack });
    process.exit(1);
  });
