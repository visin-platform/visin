import { handler, paramId, callerOf } from '@visin/backend-core';
import * as service from '../services/runViews';

export const listRuns = handler({}, ({ req }) => service.listRuns(callerOf(req), paramId(req)));
