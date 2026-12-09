import { requireInternalServiceToken } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/internalController';

/**
 * What chat asks of Vivi, by the shared internal token and never by a person's session: whether a message may be put
 * to an assistant, which assistant a person means, and cancelling questions. Mounted ahead of the user authentication,
 * so each route carries its own gate. Chat has already authorized the person for the conversation it names.
 */
export function createInternalRoutes() {
  const router = Router();
  router.post('/internal/questions/prepare', requireInternalServiceToken, controller.prepare);
  router.post('/internal/assistants/resolve', requireInternalServiceToken, controller.resolve);
  router.post('/internal/runs/cancel', requireInternalServiceToken, controller.cancelRuns);
  router.post('/internal/runs/cancel-message', requireInternalServiceToken, controller.cancelMessage);
  router.get('/internal/capabilities', requireInternalServiceToken, controller.capabilities);
  return router;
}
