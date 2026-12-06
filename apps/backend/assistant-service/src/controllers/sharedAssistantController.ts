import type { Request, Response } from 'express';
import * as service from '../services/sharedAssistantService';
import { paramId, ok } from '@visin/backend-core';

export async function getSharedAssistants(req: Request, res: Response): Promise<void> {
  const data = await service.getSharedAssistants(req, paramId(req));
  ok(res, data);
}

export async function updateSharedAssistants(req: Request, res: Response): Promise<void> {
  const data = await service.updateSharedAssistants(req, paramId(req), req.body);
  ok(res, data);
}
