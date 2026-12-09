import { handler, respond, routeParam } from '@visin/backend-core';
import * as evaluationService from '../services/evaluationService';
import * as moderation from '../services/moderationService';
import * as recorded from '../services/recordedLeaderboardService';
import { compareJudgePair, referenceEvaluation } from '../services/judgePairService';
import { listJudgeDisagreements } from '../services/judgeDisagreementService';
import {
  evaluationBodySchema,
  evaluationUuidQuerySchema,
  hideEvaluationBodySchema,
  judgeDisagreementsQuerySchema,
  listEvaluationsQuerySchema,
  promoteEvaluationBodySchema,
  recordedLeaderboardQuerySchema,
  verifyEvaluationBodySchema
} from '../validation/evaluationSchemas';

export const compareJudges = handler({}, ({ req }) =>
  compareJudgePair(routeParam(req), routeParam(req, 'otherId'), req.user?.id)
);

export const getReferenceEvaluation = handler({}, ({ req }) => referenceEvaluation(routeParam(req), req.user?.id));

export const getJudgeDisagreements = handler({ query: judgeDisagreementsQuerySchema }, ({ query, req }) =>
  listJudgeDisagreements(routeParam(req), routeParam(req, 'otherId'), req.user?.id, query)
);

export const getRecordedLeaderboard = handler({ query: recordedLeaderboardQuerySchema }, ({ query, req }) =>
  recorded.recordedLeaderboard(req.user?.id, query)
);

export const verifyEvaluation = handler({ body: verifyEvaluationBodySchema }, ({ body, req }) =>
  recorded.verifyEvaluation(routeParam(req), req.user?.id, body.verified)
);

export const checkEvaluation = handler({ body: evaluationBodySchema }, ({ body, req }) =>
  evaluationService.checkEvaluation(req.user?.id, body)
);

/** 201 for a new evaluation; 200 with the stored one when the same result was already recorded under this uuid. */
export const createEvaluation = handler({ body: evaluationBodySchema }, async ({ body, req }) => {
  const { evaluation, created } = await evaluationService.createEvaluation(req.user?.id, body);
  return respond(evaluation, {
    status: created ? 201 : 200,
    message: created ? 'Evaluation recorded' : 'Evaluation already recorded'
  });
});

export const getEvaluations = handler({ query: listEvaluationsQuerySchema }, ({ query, req }) =>
  evaluationService.listEvaluations(req.user?.id, query)
);

export const getEvaluation = handler({}, ({ req }) => evaluationService.getEvaluation(routeParam(req), req.user?.id));

export const getEvaluationByUuid = handler({ query: evaluationUuidQuerySchema }, ({ query, req }) =>
  evaluationService.getEvaluationByUuid(routeParam(req, 'uuid'), query.projectId, req.user?.id)
);

export const trashEvaluation = handler({}, ({ req }) =>
  evaluationService.setEvaluationTrashed(routeParam(req), req.user?.id, true)
);

export const restoreEvaluation = handler({}, ({ req }) =>
  evaluationService.setEvaluationTrashed(routeParam(req), req.user?.id, false)
);

/** 201 for a new evaluation; 200 with the one already promoted from this test result onto this suite. */
export const promoteEvaluation = handler({ body: promoteEvaluationBodySchema }, async ({ body, req }) => {
  const { evaluation, created } = await evaluationService.promoteEvaluation(req.user?.id, body);
  return respond(evaluation, {
    status: created ? 201 : 200,
    message: created ? 'Result promoted' : 'Result already promoted'
  });
});

export const publishEvaluation = handler({}, ({ req }) =>
  evaluationService.setEvaluationPublished(routeParam(req), req.user?.id, true)
);

export const withdrawEvaluation = handler({}, ({ req }) =>
  evaluationService.setEvaluationPublished(routeParam(req), req.user?.id, false)
);

export const approveEvaluation = handler({}, ({ req }) => moderation.approveEvaluation(routeParam(req), req.user?.id));

export const hideEvaluation = handler({ body: hideEvaluationBodySchema }, ({ body, req }) =>
  moderation.hideEvaluation(routeParam(req), req.user?.id, body.reason)
);

export const unhideEvaluation = handler({}, ({ req }) => moderation.unhideEvaluation(routeParam(req), req.user?.id));
