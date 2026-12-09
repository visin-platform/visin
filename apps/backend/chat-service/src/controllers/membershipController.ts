import { handler, paramId, callerOf } from '@visin/backend-core';
import * as service from '../services/membershipService';
import { inviteSchema, membershipSchema, removeParticipantSchema } from '../validation/conversationSchemas';

export const updateMembership = handler({ body: membershipSchema }, ({ body, req }) =>
  service.updateMembership(callerOf(req), paramId(req), body.action)
);

export const inviteParticipant = handler({ body: inviteSchema }, ({ body, req }) =>
  service.inviteParticipant(callerOf(req), paramId(req), body.handle)
);

export const removeParticipant = handler({ body: removeParticipantSchema }, ({ body, req }) =>
  service.removeParticipant(callerOf(req), paramId(req), body.userId)
);
