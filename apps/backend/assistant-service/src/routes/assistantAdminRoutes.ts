import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import {
  keyParamsSchema,
  keySchema,
  modelsQuerySchema,
  pricesSchema,
  settingsSchema,
  usageQuerySchema
} from '../validation/assistantAdminSchemas';
import * as controller from '../controllers/assistantAdminController';
import { requireAdmin } from '../middleware/requireAdmin';
import type { AssistantRateLimits } from './rateLimits';

export function createAssistantAdminRoutes(limits: AssistantRateLimits) {
  const router = Router();
  const { writeLimit, inviteLimit } = limits;
  router.get('/settings/assistant', requireAdmin, controller.getSettings);
  router.get('/settings/assistant/models', requireAdmin, validateRequest({ query: modelsQuerySchema }), controller.listModels);
  router.put('/settings/assistant', writeLimit, requireAdmin, validateRequest({ body: settingsSchema }), controller.updateSettings);
  router.get('/settings/assistant/usage', requireAdmin, validateRequest({ query: usageQuerySchema }), controller.getUsage);
  router.put('/settings/assistant/prices', writeLimit, requireAdmin, validateRequest({ body: pricesSchema }), controller.updatePrices);
  router.post('/settings/assistant/prices/backfill', inviteLimit, requireAdmin, controller.backfillQuestionPrices);
  router.post('/settings/assistant/prices/refresh', inviteLimit, requireAdmin, controller.refreshModelPrices);
  router.put('/settings/assistant/keys/:provider', inviteLimit, requireAdmin, validateRequest({ params: keyParamsSchema, body: keySchema }), controller.saveKey);
  router.delete('/settings/assistant/keys/:provider', writeLimit, requireAdmin, validateRequest({ params: keyParamsSchema }), controller.deleteKey);
  return router;
}
