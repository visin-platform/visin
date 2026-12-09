import { assertRequiredEnv, connectDb, serve } from '@visin/backend-core';
import { createApp } from './app';

// API key authenticates internal callers; HMAC secret signs the browser-direct
// upload/download URLs.
assertRequiredEnv(['MONGODB_URI', 'FILE_SERVICE_API_KEY', 'FILE_SERVICE_HMAC_SECRET']);

const PORT = process.env.PORT || 5002;

connectDb({ serviceName: 'file-service' })
  .then(() => {
    // Draining on SIGTERM lets in-flight uploads finish their current chunk.
    serve(createApp(), { port: PORT, serviceName: 'file-service' });
  })
  .catch(() => process.exit(1));
