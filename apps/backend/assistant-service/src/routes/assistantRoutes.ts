import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import { assistantInput, profileInput } from '../validation/assistantSchemas';
import * as controller from '../controllers/assistantController';
import type { AssistantRateLimits } from './rateLimits';

export function createAssistantRoutes(limits: AssistantRateLimits) {
  const router = Router();
  const { writeLimit } = limits;
  router.get('/capabilities', controller.getCapabilities);
  router.get('/usage/me', controller.getMyAllowance);
  router.get('/assistants/default', controller.getDefaultAssistant);
  router.get('/assistants/catalog', controller.listPublicAssistants);
  router.get('/assistants', controller.listAssistants);
  router.post('/assistants', writeLimit, validateRequest({ body: assistantInput }), controller.createAssistant);
  router.get('/assistants/:id/profile', controller.readProfile);
  router.post('/assistants/:id/profile', writeLimit, validateRequest({ body: profileInput }), controller.saveProfile);
  router.post('/assistants/:id', writeLimit, validateRequest({ body: assistantInput }), controller.updateAssistant);
  router.post('/assistants/:id/delete', writeLimit, controller.deleteAssistant);
  return router;
}
