import { requireInternalServiceToken, validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/internalController';
import { runFinishedSchema } from '../validation/runAlertSchemas';

/**
 * Calls from other Visin services, by the shared internal token and never by a person's session. Mounted ahead of
 * the user authentication, so each route here carries its own gate.
 */
export function createInternalRoutes() {
  const router = Router();
  router.post(
    '/internal/run-finished',
    requireInternalServiceToken,
    validateRequest({ body: runFinishedSchema }),
    controller.runFinished
  );
  return router;
}
