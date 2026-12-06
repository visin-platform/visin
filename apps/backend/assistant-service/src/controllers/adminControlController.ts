import { ok, routeParam } from '@visin/backend-core';
import type { RunsQuery } from '../validation/adminControlSchemas';
import type { Request, Response } from 'express';
import * as policies from '../services/adminPolicy';
import * as runs from '../services/adminRunService';
import * as profiles from '../services/assistantProfiles';

export async function getPolicy(req: Request, res: Response): Promise<void> {
  ok(res, await policies.getPolicy(routeParam(req)));
}

export async function savePolicy(req: Request, res: Response): Promise<void> {
  ok(res, await policies.savePolicy(req.user!.id, routeParam(req), req.body));
}

export async function listRuns(req: Request, res: Response): Promise<void> {
  ok(res, await runs.runsReport(req.query as unknown as RunsQuery));
}

export async function cancelRun(req: Request, res: Response): Promise<void> {
  await runs.cancelRun(routeParam(req));
  ok(res, { cancelled: true });
}

export async function getPlatformProfile(_req: Request, res: Response): Promise<void> {
  ok(res, await profiles.getPlatformProfile());
}

export async function savePlatformProfile(req: Request, res: Response): Promise<void> {
  ok(res, await profiles.savePlatformProfile(req.body));
}
