import { created, handler, respond, routeParam } from '@visin/backend-core';
import * as paperService from '../services/paperService';
import {
  authorshipBodySchema,
  createPaperBodySchema,
  myPapersQuerySchema,
  publicPapersQuerySchema,
  updatePaperBodySchema
} from '../validation/paperSchemas';

/** The public paper catalogue, a page at a time; the same for everyone who asks. */
export const getPublicPapers = handler({ query: publicPapersQuerySchema }, ({ query }) =>
  paperService.listPublicPapers(query)
);

/** The caller's own papers, or their trash. */
export const getMyPapers = handler({ query: myPapersQuerySchema }, ({ query, req }) =>
  paperService.listMyPapers(req.user!.id, query)
);

export const getPaper = handler({}, ({ req }) => paperService.getPaper(routeParam(req), req.user?.id));

export const createPaper = handler({ body: createPaperBodySchema }, async ({ body, req }) =>
  created(await paperService.createPaper(req.user!.id, body), 'Paper created successfully')
);

export const updatePaper = handler({ body: updatePaperBodySchema }, async ({ body, req }) =>
  respond(await paperService.updatePaper(routeParam(req), req.user!.id, body), {
    message: 'Paper updated successfully'
  })
);

export const deletePaper = handler({}, async ({ req }) => {
  await paperService.trashPaper(routeParam(req), req.user!.id);
  return respond(undefined, { message: 'Paper moved to the trash' });
});

export const restorePaper = handler({}, ({ req }) => paperService.restorePaper(routeParam(req), req.user!.id));

/** What names the caller as an author and waits for their answer. */
export const getAuthorshipRequests = handler({}, ({ req }) => paperService.listAuthorshipRequests(req.user!.id));

export const answerAuthorship = handler({ body: authorshipBodySchema }, ({ body, req }) =>
  paperService.setAuthorship(routeParam(req), req.user!.id, body.linked)
);
