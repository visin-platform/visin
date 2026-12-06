import type { Request, Response } from 'express';
import { NotFoundError, routeParam, ok } from '@visin/backend-core';
import { canEditProject, resolveProject } from '../services/projectAccessService';
import { projectsOwnedByGroup } from '../services/projectService';
import { papersOwnedByGroup } from '../services/paperService';

/**
 * For auth-service, about to issue an API key limited to this project: may the
 * user write here, and what is the project called (the key keeps the name, so
 * listing keys needs no call back to this service).
 *
 * Judged as a request from that user would be, editor groups included. Group
 * membership is read through the request's identity context, which reads the
 * acting user from `req.user`, so the user is set there first; the route is
 * reachable only with the internal service token.
 */
export const getKeyAccess = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.query as { userId: string };
  const project = await resolveProject(routeParam(req));
  if (!project) throw new NotFoundError('Project not found');
  req.user = { id: userId };
  ok(res, { id: project._id.toString(), name: project.name, canWrite: await canEditProject(project, userId), owner: project.owner });
};

/**
 * For group-service, before it deletes a group for good: the projects the group
 * still owns, trashed ones included, since nobody could restore those after.
 */
export const getOwnedByGroup = async (req: Request, res: Response): Promise<void> => {
  ok(res, await projectsOwnedByGroup(routeParam(req, 'groupId')));
};

/** The same for the papers it owns, which would be left just as unreachable. */
export const getPapersOwnedByGroup = async (req: Request, res: Response): Promise<void> => {
  ok(res, await papersOwnedByGroup(routeParam(req, 'groupId')));
};
