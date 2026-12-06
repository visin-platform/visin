import type { Request, Response } from 'express';
import * as service from '../services/conversationService';
import { paramId, ok, routeParam } from '@visin/backend-core';
import type { ListConversationsQuery } from '../validation/conversationSchemas';

export async function listConversations(req: Request, res: Response): Promise<void> {
  const data = await service.listConversations(req, req.query as unknown as ListConversationsQuery);
  ok(res, data);
}

export async function createConversation(req: Request, res: Response): Promise<void> {
  const data = await service.createConversation(req, req.body);
  ok(res, data, 201);
}

export async function openGroupChannel(req: Request, res: Response): Promise<void> {
  const data = await service.openGroupChannel(req, routeParam(req, 'groupId'));
  ok(res, data);
}

export async function getConversation(req: Request, res: Response): Promise<void> {
  const data = await service.getConversation(req, paramId(req));
  ok(res, data);
}

export async function hideConversation(req: Request, res: Response): Promise<void> {
  await service.hideConversation(req, paramId(req));
  ok(res);
}

export async function unhideConversation(req: Request, res: Response): Promise<void> {
  await service.unhideConversation(req, paramId(req));
  ok(res);
}

export async function deleteConversation(req: Request, res: Response): Promise<void> {
  await service.deleteConversation(req, paramId(req));
  ok(res);
}

export async function startNewTopic(req: Request, res: Response): Promise<void> {
  const data = await service.startNewTopic(req, paramId(req));
  ok(res, data, 201);
}
