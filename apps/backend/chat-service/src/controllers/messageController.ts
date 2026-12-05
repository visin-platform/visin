import type { Request, Response } from 'express';
import * as service from '../services/messageService';
import { paramId } from '@visin/backend-core';

export async function listMessages(req: Request, res: Response): Promise<void> {
  const data = await service.listMessages(req, paramId(req), req.query.before);
  res.json({ success: true, data });
}

export async function searchMessages(req: Request, res: Response): Promise<void> {
  const data = await service.searchMessages(req, paramId(req), { q: req.query.q, before: req.query.before });
  res.json({ success: true, data });
}

export async function sendMessage(req: Request, res: Response): Promise<void> {
  const result = await service.sendMessage(req, paramId(req), req.body);
  res.status(result.created ? 201 : 200).json({ success: true, data: result.message });
}

export async function markRead(req: Request, res: Response): Promise<void> {
  await service.markRead(req, paramId(req), req.body?.seq);
  res.json({ success: true });
}

export async function react(req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: await service.react(req, paramId(req), req.params.messageId, req.body) });
}
export async function editQuestion(req: Request, res: Response): Promise<void> {
  const result = await service.editQuestion(req, paramId(req), req.params.messageId, req.body);
  res.status(result.created ? 201 : 200).json({ success: true, data: result.message });
}
export async function unsend(req: Request, res: Response): Promise<void> {
  res.json({ success: true, data: await service.unsend(req, paramId(req), req.params.messageId) });
}
