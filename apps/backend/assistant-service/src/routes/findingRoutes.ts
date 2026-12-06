import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import { saveFindingSchema } from '../validation/findingSchemas';
import * as controller from '../controllers/findingController';
import type { AssistantRateLimits } from './rateLimits';

export function createFindingRoutes(limits: AssistantRateLimits) {
  const router = Router();
  const { writeLimit } = limits;
  router.post('/conversations/:id/findings', writeLimit, validateRequest({ body: saveFindingSchema }), controller.saveFinding);
  return router;
}
