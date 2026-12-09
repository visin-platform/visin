import { handler } from '@visin/backend-core';
import { listPublicFindings, listPublicProjects } from '../services/exploreService';
import { publicFindingsQuerySchema, publicProjectsQuerySchema } from '../validation/exploreSchemas';

/** The public project catalogue, a page at a time; the same for everyone who asks. */
export const getPublicProjects = handler({ query: publicProjectsQuerySchema }, ({ query }) =>
  listPublicProjects(query)
);

/** The latest findings in public projects; the same for everyone who asks. */
export const getPublicFindings = handler({ query: publicFindingsQuerySchema }, ({ query }) =>
  listPublicFindings(query)
);
