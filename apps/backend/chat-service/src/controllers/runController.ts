import type { Request, Response } from 'express';
import * as service from '../services/runViews';
import { paramId, ok } from '@visin/backend-core';

export async function listRuns(req: Request, res: Response): Promise<void> {
  const data = await service.listRuns(req, paramId(req));
  ok(res, data);
}
