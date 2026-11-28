import type { Request, Response } from 'express';
import * as admin from '../services/adminUserService';
import { parseLookupIds, parseNewUser, parseUserListQuery } from '../validation/adminInput';

/** The administrator pages' API over other people's accounts. The router has already required an administrator. */

const actorOf = (req: Request) => req.user!;

export const listUsers = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.listUsers(parseUserListQuery(req.query)) });
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  res.status(201).json({ success: true, data: await admin.createUser(actorOf(req), parseNewUser(req.body)) });
};

export const lookupUsers = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.lookupUsers(parseLookupIds(req.query)) });
};

export const getUser = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.getUser(req.params.id) });
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.updateUser(actorOf(req), req.params.id, req.body) });
};

export const issueRecovery = async (req: Request, res: Response): Promise<void> => {
  const data = await admin.issueRecovery(actorOf(req), req.params.id, req.body.reason);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ success: true, data });
};

export const listUserSessions = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.listUserSessions(req.params.id) });
};

export const revokeAllUserCredentials = async (req: Request, res: Response): Promise<void> => {
  await admin.revokeAllUserCredentials(actorOf(req), req.params.id);
  res.json({ success: true, data: { revoked: true } });
};

export const revokeUserSession = async (req: Request, res: Response): Promise<void> => {
  await admin.revokeUserSession(req.params.id, req.params.sessionId);
  res.json({ success: true, data: { revoked: true } });
};

export const listUserKeys = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.listUserKeys(req.params.id) });
};

export const revokeUserKey = async (req: Request, res: Response): Promise<void> => {
  await admin.revokeUserKey(req.params.id, req.params.keyId);
  res.json({ success: true, data: { revoked: true } });
};

export const listUserMemberships = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await admin.listUserMemberships(req.params.id) });
};
