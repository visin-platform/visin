import { ok } from '@visin/backend-core';
import type { Request, Response } from 'express';
import { assistantCapabilities } from '../services/capabilities';
import { prepareQuestion, resolveAssistant } from '../services/questions';
import { cancelMessageRuns, cancelRunsFor } from '../services/runService';

export async function prepare(req: Request, res: Response): Promise<void> {
  ok(res, await prepareQuestion(req.body));
}

export async function resolve(req: Request, res: Response): Promise<void> {
  ok(res, await resolveAssistant(req.body));
}

export async function cancelRuns(req: Request, res: Response): Promise<void> {
  await cancelRunsFor(req.body);
  ok(res, {});
}

export async function cancelMessage(req: Request, res: Response): Promise<void> {
  await cancelMessageRuns(req.body);
  ok(res, {});
}

export async function capabilities(req: Request, res: Response): Promise<void> {
  ok(res, await assistantCapabilities((req.query as { userId: string }).userId));
}
