import { Request } from 'express';
import {
  BadRequestError,
  checkAvatar,
  created,
  handler,
  noContent,
  reply,
  routeParam,
  UnauthorizedError
} from '@visin/backend-core';
import { InternalServiceRequest } from '../middleware/internalServiceAuth';
import * as svc from '../services/groupService';
import {
  candidatesQuerySchema,
  createGroupBodySchema,
  createInvitationBodySchema,
  invitationTokenBodySchema,
  updateGroupBodySchema,
  updateRoleBodySchema
} from '../validation/groupSchemas';

// Internal callers assert an immutable account ID after service authentication.
// Browser input never overrides the authenticated actor.
const actorId = (request: Request): string => {
  const req = request as InternalServiceRequest;
  const value = req.isInternalService ? req.query.userId : req.user?.id;
  if (typeof value !== 'string' || !value) throw new BadRequestError('User ID required');
  return value;
};

export const createGroup = handler({ body: createGroupBodySchema }, async ({ body, req }) =>
  created(await svc.createGroup(actorId(req), body.name, req.user?.email))
);

export const listMine = handler({}, async ({ req }) => {
  const userId = actorId(req);
  const groups = await svc.listMyGroups(userId);

  // Update last activity for this user in each group
  await svc.updateMemberActivity(
    groups.map((group) => group._id.toString()),
    userId
  );

  return groups;
});

export const listMyDeleted = handler({}, ({ req }) => svc.listMyDeletedGroups(actorId(req)));

/**
 * Feeds auth-service's `groupRoles` JWT claim: the distinct roles the user
 * holds across all their groups. The fronts gate admin-only UI on "am I
 * owner/admin anywhere", and that is the only thing the token needs — anything
 * wanting the groups themselves (account-front's management UI, label-service)
 * asks this service directly rather than trusting a claim that goes stale
 * between refreshes.
 */
export const getMyGroupRoles = handler({}, async ({ req }) => {
  const userId = actorId(req);
  const groups = await svc.listMyGroups(userId);
  return [...new Set(groups.map((group) => svc.memberRole(group, userId)).filter(Boolean))];
});

export const getOne = handler({}, ({ req }) => svc.getGroupIfMember(routeParam(req), actorId(req)));

export const updateGroup = handler({ body: updateGroupBodySchema }, ({ body, req }) =>
  svc.updateGroup(routeParam(req), actorId(req), body)
);

export const deleteGroup = handler({}, async ({ req }) => {
  await svc.deleteGroup(routeParam(req), actorId(req));
  return noContent();
});

export const restoreGroup = handler({}, ({ req }) => svc.restoreGroup(routeParam(req), actorId(req)));

export const permanentlyDeleteGroup = handler({}, async ({ req }) => {
  await svc.permanentlyDeleteGroup(routeParam(req), actorId(req));
  return noContent();
});

export const updateRole = handler({ body: updateRoleBodySchema }, ({ body, req }) =>
  svc.updateMemberRole(routeParam(req), actorId(req), routeParam(req, 'memberId'), body.role)
);

export const removeMember = handler({}, ({ req }) =>
  svc.removeMember(routeParam(req), actorId(req), routeParam(req, 'memberId'))
);

export const activity = handler({}, ({ req }) => svc.groupActivity(routeParam(req), actorId(req)));

export const membership = handler({}, async ({ req, res }) => {
  const result = await svc.checkMembership(routeParam(req), actorId(req));
  reply(res, { ...result });
});

export const createInvitation = handler({ body: createInvitationBodySchema }, async ({ body, req, res }) => {
  const { role, userId } = body;
  if (userId) return created(await svc.inviteAccount(routeParam(req), actorId(req), userId, role));
  const data = await svc.createInvitation(routeParam(req), actorId(req), role);
  res.setHeader('Cache-Control', 'no-store');
  return created(data);
});

export const revokeInvitations = handler({}, async ({ req }) => {
  await svc.revokeInvitations(routeParam(req), actorId(req));
  return noContent();
});

export const previewInvitation = handler({ body: invitationTokenBodySchema }, async ({ body, res }) => {
  const data = await svc.previewInvitation(body.token);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});

export const acceptInvitation = handler({ body: invitationTokenBodySchema }, async ({ body, req, res }) => {
  if (!req.user?.id) throw new UnauthorizedError('Sign in to accept an invitation');
  const data = await svc.acceptInvitation(body.token, req.user.id, req.user.email);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});

/** "Add member": accounts an owner or admin could invite, emails masked. */
export const findCandidates = handler({ query: candidatesQuerySchema }, async ({ query, req, res }) => {
  const data = await svc.findCandidates(routeParam(req), actorId(req), query.q);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});

/** Invitations addressed to the caller, waiting for an answer. */
export const listMyInvitations = handler({}, ({ req }) => svc.listMyInvitations(actorId(req)));

export const acceptAccountInvitation = handler({}, ({ req }) => {
  const email = (req as InternalServiceRequest).isInternalService ? undefined : req.user?.email;
  return svc.acceptAccountInvitation(routeParam(req, 'invitationId'), actorId(req), email);
});

export const declineAccountInvitation = handler({}, async ({ req }) => {
  await svc.declineAccountInvitation(routeParam(req, 'invitationId'), actorId(req));
  return noContent();
});

/**
 * Sets the group's picture: the body is the image itself (JPEG, PNG or WebP, which the app has already shrunk),
 * checked by its bytes. 501 where this deployment has no public address for the service to hand out.
 */
export const uploadPicture = handler({}, async ({ req, res }) => {
  const picture = await svc.setGroupPicture(routeParam(req), actorId(req), checkAvatar(req.body));
  if (!picture) {
    reply(res, { message: "Group pictures need GROUP_PUBLIC_URL set to this service's public address" }, 501);
    return;
  }
  return { picture };
});

export const removePicture = handler({}, async ({ req }) => {
  await svc.removeGroupPicture(routeParam(req), actorId(req));
  return {};
});
