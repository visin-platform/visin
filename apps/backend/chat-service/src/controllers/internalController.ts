import { ok } from '@visin/backend-core';
import type { Request, Response } from 'express';
import { notifyRunFinished } from '../services/runAlerts';

export async function runFinished(req: Request, res: Response): Promise<void> {
  ok(res, { delivered: await notifyRunFinished(req.body) });
}
