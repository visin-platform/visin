import { handler, routeParam } from '@visin/backend-core';
import { listRunSamples, writeRunSamples } from '../services/runSampleService';
import { listRunSamplesQuerySchema, runSampleBatchSchema } from '../validation/runSampleSchemas';

export const getRunSamples = handler({ query: listRunSamplesQuerySchema }, ({ query, req }) =>
  listRunSamples(routeParam(req), req.user?.id, query)
);

export const postRunSamples = handler({ body: runSampleBatchSchema }, ({ body, req }) =>
  writeRunSamples(routeParam(req), req.user?.id, body.samples)
);
