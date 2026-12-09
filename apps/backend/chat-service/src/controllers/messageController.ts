import { handler, paramId, respond, routeParam, callerOf } from '@visin/backend-core';
import * as service from '../services/messageService';
import {
  historyQuerySchema,
  messageParamsSchema,
  reactionSchema,
  readSchema,
  searchQuerySchema,
  sendSchema
} from '../validation/messageSchemas';

export const listMessages = handler({ query: historyQuerySchema }, ({ query, req }) =>
  service.listMessages(callerOf(req), paramId(req), query.before)
);

export const searchMessages = handler({ query: searchQuerySchema }, ({ query, req }) =>
  service.searchMessages(callerOf(req), paramId(req), query)
);

export const sendMessage = handler({ body: sendSchema }, async ({ body, req }) => {
  const result = await service.sendMessage(callerOf(req), paramId(req), body);
  return respond(result.message, { status: result.created ? 201 : 200 });
});

export const markRead = handler({ body: readSchema }, async ({ body, req }) => {
  await service.markRead(callerOf(req), paramId(req), body.seq);
});

export const react = handler({ params: messageParamsSchema, body: reactionSchema }, ({ body, req }) =>
  service.react(callerOf(req), paramId(req), routeParam(req, 'messageId'), body)
);

export const editQuestion = handler({ params: messageParamsSchema, body: sendSchema }, async ({ body, req }) => {
  const result = await service.editQuestion(callerOf(req), paramId(req), routeParam(req, 'messageId'), body);
  return respond(result.message, { status: result.created ? 201 : 200 });
});

export const unsend = handler({ params: messageParamsSchema }, ({ req }) =>
  service.unsend(callerOf(req), paramId(req), routeParam(req, 'messageId'))
);
