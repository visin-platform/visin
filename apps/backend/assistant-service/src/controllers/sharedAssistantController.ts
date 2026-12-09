import { handler, paramId, callerOf } from '@visin/backend-core';
import * as service from '../services/sharedAssistantService';
import { sharedAssistantSchema } from '../validation/assistantSchemas';

export const getSharedAssistants = handler({}, ({ req }) => service.getSharedAssistants(callerOf(req), paramId(req)));

export const updateSharedAssistants = handler({ body: sharedAssistantSchema }, ({ body, req }) =>
  service.updateSharedAssistants(callerOf(req), paramId(req), body)
);
