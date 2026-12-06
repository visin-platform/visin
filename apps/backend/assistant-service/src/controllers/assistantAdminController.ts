import { ok, routeParam } from '@visin/backend-core';
import type { ModelsQuery, ProviderId, UsageQuery } from '../validation/assistantAdminSchemas';
import type { Request, Response } from 'express';
import * as service from '../services/assistantAdminService';

export async function getSettings(req: Request, res: Response): Promise<void> {
  const data = await service.getSettings();
  ok(res, data);
}

export async function listModels(req: Request, res: Response): Promise<void> {
  const data = await service.listModels(req.query as ModelsQuery);
  ok(res, data);
}

export async function updateSettings(req: Request, res: Response): Promise<void> {
  const data = await service.updateSettings(req.user!.id, req.body);
  ok(res, data);
}

export async function getUsage(req: Request, res: Response): Promise<void> {
  const data = await service.getUsage(req.query as unknown as UsageQuery);
  ok(res, data);
}

export async function updatePrices(req: Request, res: Response): Promise<void> {
  const data = await service.updatePrices(req.user!.id, req.body);
  ok(res, data);
}

export async function backfillQuestionPrices(req: Request, res: Response): Promise<void> {
  const data = await service.backfillQuestionPrices(req.user!.id);
  ok(res, data);
}

export async function refreshModelPrices(req: Request, res: Response): Promise<void> {
  const data = await service.refreshModelPrices(req.user!.id);
  ok(res, data);
}

export async function saveKey(req: Request, res: Response): Promise<void> {
  const data = await service.saveKey(req.user!.id, routeParam(req, 'provider') as ProviderId, req.body.key);
  ok(res, data);
}

export async function deleteKey(req: Request, res: Response): Promise<void> {
  const data = await service.deleteKey(req.user!.id, routeParam(req, 'provider') as ProviderId);
  ok(res, data);
}
