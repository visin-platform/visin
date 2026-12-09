import { handler, routeParam } from '@visin/backend-core';
import {
  ackRequest,
  cancelRequests,
  saveSharedAssistants,
  setConversationContext,
  setMessageFinding
} from '../services/assistantApi';
import { appendMessage } from '../services/messages';
import { notify } from '../services/wakeBus';
import {
  appendAssistantMessageSchema,
  cancelRequestsSchema,
  conversationContextSchema,
  findingBodySchema,
  sharedAssistantsSaveSchema
} from '../validation/internalAssistantSchemas';

export const appendAssistantMessage = handler({ body: appendAssistantMessageSchema }, async ({ body }) => {
  const message = await appendMessage(body);
  return { id: message.id };
});

export const cancelAssistantRequests = handler({ body: cancelRequestsSchema }, async ({ body }) => {
  await cancelRequests(body);
  // A person may be watching the question they sent: tell their stream it was taken back.
  if ('conversationId' in body) notify(`conv:${body.conversationId}`);
  return {};
});

export const acknowledgeRequest = handler({}, async ({ req }) => {
  await ackRequest(routeParam(req));
  return {};
});

export const recordFinding = handler({ body: findingBodySchema }, async ({ body, req }) => {
  await setMessageFinding(routeParam(req), body.findingId);
  return {};
});

export const setContext = handler({ body: conversationContextSchema }, async ({ body, req }) => {
  const updated = await setConversationContext({ conversationId: routeParam(req), ...body });
  return { updated };
});

export const saveSharedAssistantPolicy = handler({ body: sharedAssistantsSaveSchema }, async ({ body, req }) => {
  const { expectedVersion, botIds, policy, announce } = body;
  const conversationId = routeParam(req);
  const saved = await saveSharedAssistants({ conversationId, expectedVersion, botIds, policy });
  // Idempotent by the version the change made, like any message from the assistant service.
  if (saved && announce)
    await appendMessage({
      conversationId,
      ...announce,
      kind: 'system',
      clientId: `policy:${conversationId}:${saved.membershipVersion}`
    });
  return { saved };
});
