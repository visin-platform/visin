import type { Request, Response } from 'express';
import { answerScreen, screenCallsFor } from '../services/screen';
import { paramId, ok } from '@visin/backend-core';

export async function answerScreenCall(req: Request, res: Response): Promise<void> {
  await answerScreen(req.user!.id, paramId(req), req.body);
  ok(res);
}

export async function listScreenCalls(req: Request, res: Response): Promise<void> {
  const data = await screenCallsFor(req, paramId(req), (req.query as { tab: string }).tab);
  ok(res, data);
}
