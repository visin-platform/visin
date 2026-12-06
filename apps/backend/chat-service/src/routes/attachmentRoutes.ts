import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/attachmentController';
import type { ChatRateLimits } from './rateLimits';
import { attachmentTicketSchema, attachmentUrlsSchema } from '../validation/attachmentSchemas';

export function createAttachmentRoutes(limits: ChatRateLimits) {
  const router = Router();
  router.post('/conversations/:id/attachments', limits.uploadLimit, validateRequest({ body: attachmentTicketSchema }), controller.ticket);
  router.post('/conversations/:id/attachment-urls', validateRequest({ body: attachmentUrlsSchema }), controller.urls);
  return router;
}
