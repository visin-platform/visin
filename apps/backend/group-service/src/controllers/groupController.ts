import { Request, Response } from 'express';
import { BadRequestError, checkAvatar, UnauthorizedError, ok, routeParam } from '@visin/backend-core';
import { InternalServiceRequest } from '../middleware/internalServiceAuth';
import * as svc from '../services/groupService';
import { GroupRole } from '../models/Group';

// Internal callers assert an immutable account ID after service authentication.
// Browser input never overrides the authenticated actor.
const actorId = (req: InternalServiceRequest): string => {
  const value = req.isInternalService ? req.query.userId : req.user?.id;
  if (typeof value !== 'string' || !value) throw new BadRequestError('User ID required');
  return value;
};

export const createGroup = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  const userId = actorId(req);
  const { name } = req.body as { name: string };
  const group = await svc.createGroup(userId, name, req.user?.email);
  ok(res, group, 201);
};

export const listMine = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  const userId = actorId(req);
  const groups = await svc.listMyGroups(userId);

  // Update last activity for this user in each group
  await svc.updateMemberActivity(
    groups.map((group) => group._id.toString()),
    userId
  );

  ok(res, groups);
};

export const listMyDeleted = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  const userId = actorId(req);
  const groups = await svc.listMyDeletedGroups(userId);
  ok(res, groups);
};

/**
 * Feeds auth-service's `groupRoles` JWT claim: the distinct roles the user
 * holds across all their groups. The fronts gate admin-only UI on "am I
 * owner/admin anywhere", and that is the only thing the token needs — anything
 * wanting the groups themselves (account-front's management UI, label-service)
 * asks this service directly rather than trusting a claim that goes stale
 * between refreshes.
 */
export const getMyGroupRoles = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  const userId = actorId(req);
  const groups = await svc.listMyGroups(userId);
  const roles = [...new Set(groups.map((group) => svc.memberRole(group, userId)).filter(Boolean))];
  ok(res, roles);
};

export const getOne = async (req: Request, res: Response): Promise<void> => {
  const group = await svc.getGroupIfMember(routeParam(req), actorId(req));
  ok(res, group);
};

export const updateGroup = async (req: Request, res: Response): Promise<void> => {
  const group = await svc.updateGroup(routeParam(req), actorId(req), req.body as svc.GroupUpdates);
  ok(res, group);
};

export const deleteGroup = async (req: Request, res: Response): Promise<void> => {
  await svc.deleteGroup(routeParam(req), actorId(req));
  res.status(204).send();
};

export const restoreGroup = async (req: Request, res: Response): Promise<void> => {
  const group = await svc.restoreGroup(routeParam(req), actorId(req));
  ok(res, group);
};

export const permanentlyDeleteGroup = async (req: Request, res: Response): Promise<void> => {
  await svc.permanentlyDeleteGroup(routeParam(req), actorId(req));
  res.status(204).send();
};

export const updateRole = async (req: Request, res: Response): Promise<void> => {
  const { role } = req.body as { role: GroupRole };
  const group = await svc.updateMemberRole(routeParam(req), actorId(req), routeParam(req, 'memberId'), role);

  ok(res, group);
};

export const removeMember = async (req: Request, res: Response): Promise<void> => {
  const group = await svc.removeMember(routeParam(req), actorId(req), routeParam(req, 'memberId'));

  ok(res, group);
};

export const activity = async (req: Request, res: Response): Promise<void> => {
  ok(res, await svc.groupActivity(routeParam(req), actorId(req)));
};

export const membership = async (req: Request, res: Response): Promise<void> => {
  const userId = actorId(req);
  const result = await svc.checkMembership(routeParam(req), userId);
  res.json({ success: true, ...result });
};

export const createInvitation = async (req: Request, res: Response): Promise<void> => {
  const { role, userId } = req.body as { role: GroupRole; userId?: string };
  if (userId) {
    ok(res, await svc.inviteAccount(routeParam(req), actorId(req), userId, role), 201);
    return;
  }
  const data = await svc.createInvitation(routeParam(req), actorId(req), role);
  res.setHeader('Cache-Control', 'no-store');
  ok(res, data, 201);
};

export const revokeInvitations = async (req: Request, res: Response): Promise<void> => {
  await svc.revokeInvitations(routeParam(req), actorId(req));
  res.status(204).send();
};

export const previewInvitation = async (req: Request, res: Response): Promise<void> => {
  const data = await svc.previewInvitation(req.body.token as string);
  res.setHeader('Cache-Control', 'no-store');
  ok(res, data);
};

export const acceptInvitation = async (req: Request, res: Response): Promise<void> => {
  if (!req.user?.id) throw new UnauthorizedError('Sign in to accept an invitation');
  const data = await svc.acceptInvitation(req.body.token as string, req.user.id, req.user.email);
  res.setHeader('Cache-Control', 'no-store');
  ok(res, data);
};

/** "Add member": accounts an owner or admin could invite, emails masked. */
export const findCandidates = async (req: Request, res: Response): Promise<void> => {
  const data = await svc.findCandidates(routeParam(req), actorId(req), req.query.q as string);
  res.setHeader('Cache-Control', 'no-store');
  ok(res, data);
};

/** Invitations addressed to the caller, waiting for an answer. */
export const listMyInvitations = async (req: Request, res: Response): Promise<void> => {
  ok(res, await svc.listMyInvitations(actorId(req)));
};

export const acceptAccountInvitation = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  const email = req.isInternalService ? undefined : req.user?.email;
  const data = await svc.acceptAccountInvitation(routeParam(req, 'invitationId'), actorId(req), email);
  ok(res, data);
};

export const declineAccountInvitation = async (req: Request, res: Response): Promise<void> => {
  await svc.declineAccountInvitation(routeParam(req, 'invitationId'), actorId(req));
  res.status(204).send();
};

/**
 * Sets the group's picture: the body is the image itself (JPEG, PNG or WebP, which the app has already shrunk),
 * checked by its bytes. 501 where this deployment has no public address for the service to hand out.
 */
export const uploadPicture = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  const picture = await svc.setGroupPicture(routeParam(req), actorId(req), checkAvatar(req.body));
  if (!picture) {
    res.status(501).json({
      success: false,
      message: "Group pictures need GROUP_SERVICE_URL set to this service's public address"
    });
    return;
  }
  ok(res, { picture });
};

export const removePicture = async (req: InternalServiceRequest, res: Response): Promise<void> => {
  await svc.removeGroupPicture(routeParam(req), actorId(req));
  ok(res, {});
};
