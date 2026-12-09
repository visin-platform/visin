import { created, handler, paramId, routeParam, callerOf } from '@visin/backend-core';
import * as service from '../services/conversationService';
import { createSchema, groupParamsSchema, listQuerySchema } from '../validation/conversationSchemas';

export const listConversations = handler({ query: listQuerySchema }, ({ query, req }) =>
  service.listConversations(callerOf(req), query)
);

export const createConversation = handler({ body: createSchema }, async ({ body, req }) =>
  created(await service.createConversation(callerOf(req), body))
);

export const openGroupChannel = handler({ params: groupParamsSchema }, ({ req }) =>
  service.openGroupChannel(callerOf(req), routeParam(req, 'groupId'))
);

export const getConversation = handler({}, ({ req }) => service.getConversation(callerOf(req), paramId(req)));

export const hideConversation = handler({}, async ({ req }) => {
  await service.hideConversation(callerOf(req), paramId(req));
});

export const unhideConversation = handler({}, async ({ req }) => {
  await service.unhideConversation(callerOf(req), paramId(req));
});

export const deleteConversation = handler({}, async ({ req }) => {
  await service.deleteConversation(callerOf(req), paramId(req));
});

export const startNewTopic = handler({}, async ({ req }) =>
  created(await service.startNewTopic(callerOf(req), paramId(req)))
);
