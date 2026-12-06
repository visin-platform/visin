import { requireInternalServiceToken, validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/assistantInternalController';
import {
  appendAssistantMessageSchema,
  cancelRequestsSchema,
  conversationContextSchema,
  findingBodySchema,
  sharedAssistantsSaveSchema
} from '../validation/internalAssistantSchemas';

/**
 * The assistant service changing chat's data: by the shared internal token, never by a person's session, and only these
 * operations. Mounted ahead of the user authentication, so each route carries its own gate. The assistant service has
 * checked the person's access to a conversation by reading it; chat re-checks nothing it is told to carry out, and
 * does only what it would do for itself: a message gets its sequence, wakes the streams and is idempotent by its
 * `clientId`.
 */
export function createAssistantInternalRoutes() {
  const router = Router();
  const base = '/internal/assistant';
  router.post(
    `${base}/messages`,
    requireInternalServiceToken,
    validateRequest({ body: appendAssistantMessageSchema }),
    controller.appendAssistantMessage
  );
  router.post(
    `${base}/messages/cancel-requests`,
    requireInternalServiceToken,
    validateRequest({ body: cancelRequestsSchema }),
    controller.cancelAssistantRequests
  );
  router.post(`${base}/messages/:id/ack`, requireInternalServiceToken, controller.acknowledgeRequest);
  router.post(
    `${base}/messages/:id/finding`,
    requireInternalServiceToken,
    validateRequest({ body: findingBodySchema }),
    controller.recordFinding
  );
  router.post(
    `${base}/conversations/:id/context`,
    requireInternalServiceToken,
    validateRequest({ body: conversationContextSchema }),
    controller.setContext
  );
  router.post(
    `${base}/conversations/:id/shared-assistants`,
    requireInternalServiceToken,
    validateRequest({ body: sharedAssistantsSaveSchema }),
    controller.saveSharedAssistantPolicy
  );
  return router;
}
