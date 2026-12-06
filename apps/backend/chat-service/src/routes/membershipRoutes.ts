import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import * as controller from '../controllers/membershipController';
import type { ChatRateLimits } from './rateLimits';
import { inviteSchema, membershipSchema, removeParticipantSchema } from '../validation/conversationSchemas';

export function createMembershipRoutes(limits: ChatRateLimits) {
  const router = Router();
  const { writeLimit, inviteLimit } = limits;
  router.post('/conversations/:id/membership', writeLimit, validateRequest({ body: membershipSchema }), controller.updateMembership);
  router.post('/conversations/:id/participants', inviteLimit, validateRequest({ body: inviteSchema }), controller.inviteParticipant);
  router.post('/conversations/:id/remove-participant', writeLimit, validateRequest({ body: removeParticipantSchema }), controller.removeParticipant);
  return router;
}
