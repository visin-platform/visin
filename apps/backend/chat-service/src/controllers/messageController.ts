import type { Request, Response } from 'express';
import * as service from '../services/messageService';
import { paramId, ok, routeParam } from '@visin/backend-core';
import type { SearchQuery } from '../validation/messageSchemas';

export async function listMessages(req: Request, res: Response): Promise<void> {
  const data = await service.listMessages(req, paramId(req), (req.query as { before?: number }).before);
  ok(res, data);
}

export async function searchMessages(req: Request, res: Response): Promise<void> {
  const data = await service.searchMessages(req, paramId(req), req.query as unknown as SearchQuery);
  ok(res, data);
}

export async function sendMessage(req: Request, res: Response): Promise<void> {
  const result = await service.sendMessage(req, paramId(req), req.body);
  ok(res, result.message, result.created ? 201 : 200);
}

export async function markRead(req: Request, res: Response): Promise<void> {
  await service.markRead(req, paramId(req), req.body.seq);
  ok(res);
}

export async function react(req: Request, res: Response): Promise<void> {
  ok(res, await service.react(req, paramId(req), routeParam(req, 'messageId'), req.body));
}
export async function editQuestion(req: Request, res: Response): Promise<void> {
  const result = await service.editQuestion(req, paramId(req), routeParam(req, 'messageId'), req.body);
  ok(res, result.message, result.created ? 201 : 200);
}
export async function unsend(req: Request, res: Response): Promise<void> {
  ok(res, await service.unsend(req, paramId(req), routeParam(req, 'messageId')));
}
