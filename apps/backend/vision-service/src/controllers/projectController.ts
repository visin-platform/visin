import { created, handler, respond, routeParam } from '@visin/backend-core';
import * as projectService from '../services/projectService';
import {
  createProjectBodySchema,
  getProjectsQuerySchema,
  transferProjectBodySchema,
  updateProjectBodySchema
} from '../validation/projectSchemas';

// Get projects (public + private for logged in user)
export const getProjects = handler({ query: getProjectsQuerySchema }, ({ query, req }) =>
  projectService.listProjects(req.user?.id, query)
);

// `:id` is an id or a slug.
export const getProjectByIdOrSlug = handler({}, ({ req }) =>
  projectService.getProjectByIdOrSlug(routeParam(req), req.user?.id)
);

export const createProject = handler({ body: createProjectBodySchema }, async ({ body, req }) =>
  created(await projectService.createProject(req.user!.id, body), 'Project created successfully')
);

export const updateProject = handler({ body: updateProjectBodySchema }, async ({ body, req }) =>
  respond(await projectService.updateProject(routeParam(req), req.user!.id, body), {
    message: 'Project updated successfully'
  })
);

// Move a project to the trash, with its trainings: restorable by its owner for 30 days
export const deleteProject = handler({}, async ({ req }) => {
  await projectService.trashProject(routeParam(req), req.user!.id);
  return respond(undefined, { message: 'Project moved to the trash' });
});

export const listTrashedProjects = handler({}, ({ req }) => projectService.listTrashedProjects(req.user!.id));

export const restoreProject = handler({}, ({ req }) => projectService.restoreProject(routeParam(req), req.user!.id));

export const deleteProjectForever = handler({}, async ({ req }) => {
  await projectService.deleteProjectForever(routeParam(req), req.user!.id);
  return respond(undefined, { message: 'Project deleted' });
});

export const transferProject = handler({ body: transferProjectBodySchema }, ({ body, req }) =>
  projectService.transferProject(routeParam(req), req.user!.id, body.owner)
);

// Get project dashboard stats (aggregated stats for overview)
export const getProjectDashboardStats = handler({}, ({ req }) =>
  projectService.getProjectDashboardStats(routeParam(req), req.user?.id)
);
