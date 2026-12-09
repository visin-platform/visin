import { handler, respond } from '@visin/backend-core';
import * as evaluationService from '../services/evaluationService';
import * as moderation from '../services/moderationService';
import * as suiteService from '../services/suiteService';
import { suiteLeaderboardQuerySchema } from '../validation/evaluationSchemas';
import {
  checkSuiteBodySchema,
  createSuiteBodySchema,
  listSuitesQuerySchema,
  suiteParamsSchema,
  suiteUpdateParamsSchema,
  updateSuiteBodySchema
} from '../validation/suiteSchemas';

export const getSuites = handler({ query: listSuitesQuerySchema }, ({ query, req }) =>
  suiteService.listSuites(req.user?.id, query)
);

export const getSuite = handler({ params: suiteParamsSchema }, ({ params, req }) =>
  suiteService.getSuite(params.slug, params.version, req.user?.id)
);

/** The digest of a protocol file, stored nowhere: what an evaluator records as the protocol it ran. */
export const checkSuite = handler({ body: checkSuiteBodySchema }, ({ body, req }) =>
  suiteService.checkSuiteProtocol(req.user?.id, body)
);

/** 201 for a new version; 200 with the stored one when the same protocol was already published. */
export const createSuite = handler({ body: createSuiteBodySchema }, async ({ body, req }) => {
  const { suite, created } = await suiteService.createSuite(req.user?.id, body);
  return respond(suite, {
    status: created ? 201 : 200,
    message: created ? 'Suite published' : 'Suite already published'
  });
});

export const updateSuite = handler(
  { params: suiteUpdateParamsSchema, body: updateSuiteBodySchema },
  ({ params, body, req }) => suiteService.updateSuite(params.slug, params.version, req.user?.id, body)
);

/** Ranked evaluations of one suite version, over the ones the caller may read. */
export const getSuiteLeaderboard = handler(
  { params: suiteParamsSchema, query: suiteLeaderboardQuerySchema },
  ({ params, query, req }) => evaluationService.suiteLeaderboard(params.slug, params.version, req.user?.id, query)
);

/** What waits for approval on a suite, and what was hidden from it: for a manager of the suite's project. */
export const getSuiteSubmissions = handler({ params: suiteUpdateParamsSchema }, ({ params, req }) =>
  moderation.listSubmissions(params.slug, params.version, req.user?.id)
);
