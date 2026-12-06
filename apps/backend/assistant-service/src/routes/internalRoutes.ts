import { requireInternalServiceToken, validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/internalController';
import {
  cancelMessageRunsSchema,
  cancelRunsSchema,
  capabilitiesQuerySchema,
  prepareQuestionSchema,
  resolveAssistantSchema
} from '../validation/internalSchemas';

/**
 * What chat asks of Vivi, by the shared internal token and never by a person's session: whether a message may be put
 * to an assistant, which assistant a person means, and cancelling questions. Mounted ahead of the user authentication,
 * so each route carries its own gate. Chat has already authorized the person for the conversation it names.
 */
export function createInternalRoutes() {
  const router = Router();
  router.post(
    '/internal/questions/prepare',
    requireInternalServiceToken,
    validateRequest({ body: prepareQuestionSchema }),
    controller.prepare
  );
  router.post(
    '/internal/assistants/resolve',
    requireInternalServiceToken,
    validateRequest({ body: resolveAssistantSchema }),
    controller.resolve
  );
  router.post(
    '/internal/runs/cancel',
    requireInternalServiceToken,
    validateRequest({ body: cancelRunsSchema }),
    controller.cancelRuns
  );
  router.post(
    '/internal/runs/cancel-message',
    requireInternalServiceToken,
    validateRequest({ body: cancelMessageRunsSchema }),
    controller.cancelMessage
  );
  router.get(
    '/internal/capabilities',
    requireInternalServiceToken,
    validateRequest({ query: capabilitiesQuerySchema }),
    controller.capabilities
  );
  return router;
}
