import { ok, routeParam } from '@visin/backend-core';
import type { Request, Response } from 'express';
import {
  ackRequest,
  cancelRequests,
  saveSharedAssistants,
  setConversationContext,
  setMessageFinding
} from '../services/assistantApi';
import { appendMessage } from '../services/messages';
import { notify } from '../services/wakeBus';

export async function appendAssistantMessage(req: Request, res: Response): Promise<void> {
  const message = await appendMessage(req.body);
  ok(res, { id: message.id });
}

export async function cancelAssistantRequests(req: Request, res: Response): Promise<void> {
  const selector = req.body;
  await cancelRequests(selector);
  // A person may be watching the question they sent: tell their stream it was taken back.
  if ('conversationId' in selector) notify(`conv:${selector.conversationId}`);
  ok(res, {});
}

export async function acknowledgeRequest(req: Request, res: Response): Promise<void> {
  await ackRequest(routeParam(req));
  ok(res, {});
}

export async function recordFinding(req: Request, res: Response): Promise<void> {
  await setMessageFinding(routeParam(req), req.body.findingId);
  ok(res, {});
}

export async function setContext(req: Request, res: Response): Promise<void> {
  const updated = await setConversationContext({ conversationId: routeParam(req), ...req.body });
  ok(res, { updated });
}

export async function saveSharedAssistantPolicy(req: Request, res: Response): Promise<void> {
  const { expectedVersion, botIds, policy, announce } = req.body;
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
  ok(res, { saved });
}
