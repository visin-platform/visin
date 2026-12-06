import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import { screenCallsQuerySchema, screenResultSchema } from '../services/screen';
import * as controller from '../controllers/screenController';
import type { AssistantRateLimits } from './rateLimits';

export function createScreenRoutes(limits: AssistantRateLimits) {
  const router = Router();
  router.get('/conversations/:id/screen-calls', validateRequest({ query: screenCallsQuerySchema }), controller.listScreenCalls);
  router.post('/screen-calls/:id/result', limits.writeLimit, validateRequest({ body: screenResultSchema }), controller.answerScreenCall);
  return router;
}
