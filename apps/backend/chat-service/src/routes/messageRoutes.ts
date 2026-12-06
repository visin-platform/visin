import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/messageController';
import type { ChatRateLimits } from './rateLimits';
import {
  historyQuerySchema,
  messageParamsSchema,
  reactionSchema,
  readSchema,
  searchQuerySchema,
  sendSchema
} from '../validation/messageSchemas';

export function createMessageRoutes(limits: ChatRateLimits) {
  const router = Router();
  const { writeLimit } = limits;
  router.get('/conversations/:id/messages', validateRequest({ query: historyQuerySchema }), controller.listMessages);
  router.get('/conversations/:id/messages/search', validateRequest({ query: searchQuerySchema }), controller.searchMessages);
  router.post('/conversations/:id/messages', writeLimit, validateRequest({ body: sendSchema }), controller.sendMessage);
  router.post('/conversations/:id/messages/:messageId/reaction', writeLimit, validateRequest({ params: messageParamsSchema, body: reactionSchema }), controller.react);
  router.post('/conversations/:id/messages/:messageId/edit', writeLimit, validateRequest({ params: messageParamsSchema, body: sendSchema }), controller.editQuestion);
  router.post('/conversations/:id/messages/:messageId/unsend', writeLimit, validateRequest({ params: messageParamsSchema }), controller.unsend);
  router.post('/conversations/:id/read', validateRequest({ body: readSchema }), controller.markRead);
  return router;
}
