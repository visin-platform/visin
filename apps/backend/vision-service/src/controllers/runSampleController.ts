import { routeParam, ok } from '@visin/backend-core';
import type { Request, Response } from 'express';
import { listRunSamples, writeRunSamples } from '../services/runSampleService';
import type { ListRunSamplesQuery } from '../validation/runSampleSchemas';

export async function getRunSamples(req: Request, res: Response): Promise<void> {
  const data = await listRunSamples(routeParam(req), req.user?.id, req.query as unknown as ListRunSamplesQuery);
  ok(res, data);
}

export async function postRunSamples(req: Request, res: Response): Promise<void> {
  const data = await writeRunSamples(routeParam(req), req.user?.id, req.body.samples);
  ok(res, data);
}
