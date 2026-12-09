import { handler, routeParam } from '@visin/backend-core';
import * as policies from '../services/adminPolicy';
import * as runs from '../services/adminRunService';
import * as profiles from '../services/assistantProfiles';
import {
  globalPolicyBodySchema,
  policyParamsSchema,
  runParamsSchema,
  runsQuerySchema,
  userPolicyBodySchema
} from '../validation/adminControlSchemas';
import { platformProfileInput } from '../validation/assistantSchemas';

export const getGlobalPolicy = handler({}, () => policies.getPolicy());

export const getUserPolicy = handler({ params: policyParamsSchema }, ({ params }) => policies.getPolicy(params.id));

export const saveGlobalPolicy = handler({ body: globalPolicyBodySchema }, ({ body, req }) =>
  policies.savePolicy(req.user!.id, undefined, body)
);

export const saveUserPolicy = handler(
  { params: policyParamsSchema, body: userPolicyBodySchema },
  ({ params, body, req }) => policies.savePolicy(req.user!.id, params.id, body)
);

export const listRuns = handler({ query: runsQuerySchema }, ({ query }) => runs.runsReport(query));

export const cancelRun = handler({ params: runParamsSchema }, async ({ req }) => {
  await runs.cancelRun(routeParam(req));
  return { cancelled: true };
});

export const getPlatformProfile = handler({}, () => profiles.getPlatformProfile());

export const savePlatformProfile = handler({ body: platformProfileInput }, ({ body }) =>
  profiles.savePlatformProfile(body)
);
