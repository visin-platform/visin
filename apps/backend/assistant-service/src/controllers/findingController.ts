import { handler, paramId, callerOf } from '@visin/backend-core';
import * as service from '../services/findingService';
import { saveFindingSchema } from '../validation/findingSchemas';

export const saveFinding = handler({ body: saveFindingSchema }, ({ body, req }) =>
  service.saveFinding(callerOf(req), paramId(req), body)
);
