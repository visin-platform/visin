import type { Request, Response } from 'express';
import * as service from '../services/runService';
import { paramId } from '@visin/backend-core';

export async function cancelRuns(req: Request, res: Response): Promise<void> {
  await service.cancelRuns(req, paramId(req));
  res.json({ success: true });
}
