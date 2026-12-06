import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/conversationController';
import type { ChatRateLimits } from './rateLimits';
import { createSchema, groupParamsSchema, listQuerySchema } from '../validation/conversationSchemas';

export function createConversationRoutes(limits: ChatRateLimits) {
  const router = Router();
  const { writeLimit, inviteLimit } = limits;
  router.get('/conversations', validateRequest({ query: listQuerySchema }), controller.listConversations);
  router.post('/conversations', inviteLimit, validateRequest({ body: createSchema }), controller.createConversation);
  router.post('/groups/:groupId/channel', writeLimit, validateRequest({ params: groupParamsSchema }), controller.openGroupChannel);
  router.get('/conversations/:id', controller.getConversation);
  router.delete('/conversations/:id', writeLimit, controller.deleteConversation);
  router.post('/conversations/:id/hide', writeLimit, controller.hideConversation);
  router.delete('/conversations/:id/hide', writeLimit, controller.unhideConversation);
  router.post('/conversations/:id/topic', writeLimit, controller.startNewTopic);
  return router;
}
