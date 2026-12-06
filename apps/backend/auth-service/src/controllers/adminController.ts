import { ok } from '@visin/backend-core';
import type { Request, Response } from 'express';
import * as admin from '../services/adminUserService';
import { parseLookupIds, parseNewUser, parseUserListQuery } from '../validation/adminInput';

/** The administrator pages' API over other people's accounts. The router has already required an administrator. */

const actorOf = (req: Request) => req.user!;

export const listUsers = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.listUsers(parseUserListQuery(req.query)));
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.createUser(actorOf(req), parseNewUser(req.body)), 201);
};

export const lookupUsers = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.lookupUsers(parseLookupIds(req.query)));
};

export const getUser = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.getUser(req.params.id));
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.updateUser(actorOf(req), req.params.id, req.body));
};

export const issueRecovery = async (req: Request, res: Response): Promise<void> => {
  const data = await admin.issueRecovery(actorOf(req), req.params.id, req.body.reason);
  res.setHeader('Cache-Control', 'no-store');
  ok(res, data);
};

export const listUserSessions = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.listUserSessions(req.params.id));
};

export const revokeAllUserCredentials = async (req: Request, res: Response): Promise<void> => {
  await admin.revokeAllUserCredentials(actorOf(req), req.params.id);
  ok(res, { revoked: true });
};

export const revokeUserSession = async (req: Request, res: Response): Promise<void> => {
  await admin.revokeUserSession(req.params.id, req.params.sessionId);
  ok(res, { revoked: true });
};

export const listUserKeys = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.listUserKeys(req.params.id));
};

export const revokeUserKey = async (req: Request, res: Response): Promise<void> => {
  await admin.revokeUserKey(req.params.id, req.params.keyId);
  ok(res, { revoked: true });
};

export const listUserMemberships = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.listUserMemberships(req.params.id));
};
