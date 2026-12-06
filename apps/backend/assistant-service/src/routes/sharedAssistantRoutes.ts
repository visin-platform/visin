import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import { sharedAssistantSchema } from '../validation/assistantSchemas';
import * as controller from '../controllers/sharedAssistantController';
import type { AssistantRateLimits } from './rateLimits';

export function createSharedAssistantRoutes(limits: AssistantRateLimits) {
  const router = Router();
  const { writeLimit } = limits;
  router.get('/conversations/:id/assistants', controller.getSharedAssistants);
  router.post('/conversations/:id/assistants', writeLimit, validateRequest({ body: sharedAssistantSchema }), controller.updateSharedAssistants);
  return router;
}
