import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/pushController';
import type { ChatRateLimits } from './rateLimits';
import { pushSubscriptionSchema, unreadQuerySchema, unsubscribeSchema } from '../validation/pushSchemas';
import { pushPreferencesSchema } from '../validation/runAlertSchemas';

export function createPushRoutes(limits: ChatRateLimits) {
  const router = Router();
  router.get('/push/config', controller.config);
  router.get('/push/unread', validateRequest({ query: unreadQuerySchema }), controller.unread);
  router.get('/push/preferences', controller.preferences);
  router.put('/push/preferences', limits.writeLimit, validateRequest({ body: pushPreferencesSchema }), controller.savePreferences);
  router.post('/push/subscriptions', limits.writeLimit, validateRequest({ body: pushSubscriptionSchema }), controller.subscribe);
  router.delete('/push/subscriptions', limits.writeLimit, validateRequest({ body: unsubscribeSchema }), controller.unsubscribe);
  return router;
}
