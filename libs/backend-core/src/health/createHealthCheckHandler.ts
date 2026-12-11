import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { appVersion } from '../config/version';

export interface CreateHealthCheckHandlerOptions {
  serviceName: string;
  description?: string;
  /** Include MongoDB connection status and fail the check (503) if disconnected. */
  checkMongo?: boolean;
  /** The version to report; defaults to the release the process was built from (`appVersion`). */
  version?: string;
}

/**
 * Builds a GET /health handler. Services with a MongoDB dependency should
 * pass checkMongo: true so the endpoint reports 503 while disconnected;
 * services without one get a plain 200 liveness response.
 */
export function createHealthCheckHandler(options: CreateHealthCheckHandlerOptions) {
  const { serviceName, description, checkMongo = false, version = appVersion() } = options;

  return async (_req: Request, res: Response): Promise<void> => {
    if (!checkMongo) {
      res.status(200).json({
        status: 'ok',
        service: serviceName,
        timestamp: new Date().toISOString(),
        version
      });
      return;
    }

    try {
      const isMongoHealthy = mongoose.connection.readyState === 1;

      res.status(isMongoHealthy ? 200 : 503).json({
        status: isMongoHealthy ? 'ok' : 'error',
        service: serviceName,
        type: 'backend',
        timestamp: new Date().toISOString(),
        version,
        ...(description && { description }),
        dependencies: {
          mongodb: isMongoHealthy ? 'connected' : 'disconnected'
        }
      });
    } catch {
      res.status(503).json({
        status: 'error',
        service: serviceName,
        type: 'backend',
        timestamp: new Date().toISOString(),
        version,
        ...(description && { description }),
        error: 'Health check failed'
      });
    }
  };
}
