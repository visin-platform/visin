import type { Request, Response } from 'express';
import * as service from '../services/membershipService';
import { paramId, ok } from '@visin/backend-core';

export async function updateMembership(req: Request, res: Response): Promise<void> {
  const data = await service.updateMembership(req, paramId(req), req.body.action);
  ok(res, data);
}

export async function inviteParticipant(req: Request, res: Response): Promise<void> {
  const data = await service.inviteParticipant(req, paramId(req), req.body.handle);
  ok(res, data);
}

export async function removeParticipant(req: Request, res: Response): Promise<void> {
  const data = await service.removeParticipant(req, paramId(req), req.body.userId);
  ok(res, data);
}
