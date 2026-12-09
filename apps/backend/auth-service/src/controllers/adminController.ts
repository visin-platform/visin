import { created, handler, routeParam } from '@visin/backend-core';
import type { Request } from 'express';
import * as admin from '../services/adminUserService';
import { lookupQuerySchema, newUserSchema, userListQuerySchema } from '../validation/adminInput';
import { checked } from '../validation/checked';

/** The administrator pages' API over other people's accounts. The router has already required an administrator. */

const actorOf = (req: Request) => req.user!;
const userId = (req: Request) => routeParam(req);

export const listUsers = handler({}, ({ req }) => admin.listUsers(checked(userListQuerySchema, req.query)));

export const createUser = handler({}, async ({ req }) =>
  created(await admin.createUser(actorOf(req), checked(newUserSchema, req.body ?? {})))
);

export const lookupUsers = handler({}, ({ req }) => admin.lookupUsers(checked(lookupQuerySchema, req.query).ids));

export const getUser = handler({}, ({ req }) => admin.getUser(userId(req)));

// oxlint-disable-next-line visin/no-unchecked-body -- the service checks it after the lease, the administrator and the account, in that order
export const updateUser = handler({}, ({ req }) => admin.updateUser(actorOf(req), userId(req), req.body));

export const issueRecovery = handler({}, async ({ req, res }) => {
  // oxlint-disable-next-line visin/no-unchecked-body -- the service checks the reason after finding the account
  const data = await admin.issueRecovery(actorOf(req), userId(req), req.body?.reason);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});

export const listUserSessions = handler({}, ({ req }) => admin.listUserSessions(userId(req)));

export const revokeAllUserCredentials = handler({}, async ({ req }) => {
  await admin.revokeAllUserCredentials(actorOf(req), userId(req));
  return { revoked: true };
});

export const revokeUserSession = handler({}, async ({ req }) => {
  await admin.revokeUserSession(userId(req), routeParam(req, 'sessionId'));
  return { revoked: true };
});

export const listUserKeys = handler({}, ({ req }) => admin.listUserKeys(userId(req)));

export const revokeUserKey = handler({}, async ({ req }) => {
  await admin.revokeUserKey(userId(req), routeParam(req, 'keyId'));
  return { revoked: true };
});

export const listUserMemberships = handler({}, ({ req }) => admin.listUserMemberships(userId(req)));
