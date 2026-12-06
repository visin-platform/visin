import { getAssistantProfile, saveAssistantProfile } from '../services/assistantProfiles';
import type { Request, Response } from 'express';
import * as service from '../services/assistantService';
import { myAllowance } from '../services/allowance';
import { assistantCapabilities } from '../services/capabilities';
import { paramId, ok } from '@visin/backend-core';

export async function listAssistants(req: Request, res: Response): Promise<void> {
  const data = await service.listAssistants(req.user!.id);
  ok(res, data);
}

export async function createAssistant(req: Request, res: Response): Promise<void> {
  const data = service.assistantView(await service.createAssistant(req.user!.id, req.body), req.user!.id);
  ok(res, data, 201);
}

export async function updateAssistant(req: Request, res: Response): Promise<void> {
  const data = service.assistantView(await service.updateAssistant(req.user!.id, paramId(req), req.body), req.user!.id);
  ok(res, data);
}

export async function deleteAssistant(req: Request, res: Response): Promise<void> {
  const data = await service.deleteAssistant(req.user!.id, paramId(req));
  ok(res, data);
}

export async function listPublicAssistants(_req: Request, res: Response): Promise<void> {
  ok(res, await service.listPublicAssistants());
}

export async function readProfile(req: Request, res: Response): Promise<void> {
  ok(res, await getAssistantProfile(req.user!.id, paramId(req)));
}
export async function saveProfile(req: Request, res: Response): Promise<void> {
  ok(res, await saveAssistantProfile(req.user!.id, paramId(req), req.body));
}

/** Resolve the same effective assistant used by conversation creation, including the platform fallback. */
export async function getDefaultAssistant(req: Request, res: Response): Promise<void> {
  const assistant = await service.defaultAssistantFor(req.user!.id);
  ok(res, assistant ? { _id: assistant.id, name: assistant.name } : null);
}

export async function getMyAllowance(req: Request, res: Response): Promise<void> {
  ok(res, await myAllowance(req.user!.id));
}

/** Whether Vivi can answer, with what, and whether this person can set it up. Chat adds its own part to the page's. */
export async function getCapabilities(req: Request, res: Response): Promise<void> {
  ok(res, await assistantCapabilities(req.user!.id));
}
