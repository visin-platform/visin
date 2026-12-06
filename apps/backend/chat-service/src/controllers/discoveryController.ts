import { ok } from '@visin/backend-core';
import type { Request, Response } from 'express';
import * as service from '../services/discoveryService';

export async function getCapabilities(req: Request, res: Response): Promise<void> {
  const data = await service.getCapabilities(req.user!.id);
  ok(res, data);
}

export async function listGroups(req: Request, res: Response): Promise<void> {
  const data = await service.listGroups(req.user!.id);
  ok(res, data);
}

export async function listProjects(req: Request, res: Response): Promise<void> {
  const data = await service.listProjects(req);
  ok(res, data);
}

export async function listContacts(req: Request, res: Response): Promise<void> {
  const data = await service.listContacts(req);
  ok(res, data);
}

export async function getPerson(req: Request, res: Response): Promise<void> {
  const data = await service.getPerson(req.params.handle);
  ok(res, data);
}
