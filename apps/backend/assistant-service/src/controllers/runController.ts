import { handler, paramId, callerOf } from '@visin/backend-core';
import * as service from '../services/runService';

export const cancelRuns = handler({}, async ({ req }) => {
  await service.cancelRuns(callerOf(req), paramId(req));
});
