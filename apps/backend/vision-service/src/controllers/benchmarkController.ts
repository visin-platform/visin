import { created, handler, respond, routeParam } from '@visin/backend-core';
import * as benchmarkService from '../services/benchmarkService';
import {
  createBenchmarkBodySchema,
  getBenchmarksQuerySchema,
  getBenchmarkStatsQuerySchema,
  updateBenchmarkBodySchema
} from '../validation/benchmarkSchemas';

export const getBenchmarks = handler({ query: getBenchmarksQuerySchema }, ({ query, req }) =>
  benchmarkService.getBenchmarks(query, req.user?.id)
);

export const getBenchmarkById = handler({}, ({ req }) =>
  benchmarkService.getBenchmarkById(routeParam(req), req.user?.id)
);

// Create benchmark from JSON data
export const createBenchmark = handler({ body: createBenchmarkBodySchema }, async ({ body, req }) =>
  created(await benchmarkService.createBenchmark(body, req.projectId, req.user?.id), 'Benchmark created successfully')
);

// Upload benchmark from JSON file
export const uploadBenchmark = handler({ body: createBenchmarkBodySchema }, async ({ body, req }) =>
  created(await benchmarkService.uploadBenchmark(body, req.projectId, req.user?.id), 'Benchmark uploaded successfully')
);

export const getBenchmarkStats = handler({ query: getBenchmarkStatsQuerySchema }, ({ query, req }) =>
  benchmarkService.getBenchmarkStats(query.training_uuid, req.user?.id)
);

export const updateBenchmark = handler({ body: updateBenchmarkBodySchema }, async ({ body, req }) =>
  respond(await benchmarkService.updateBenchmark(routeParam(req), body, req.user?.id, req.projectId), {
    message: 'Benchmark updated successfully'
  })
);

// Delete benchmark (soft delete)
export const deleteBenchmark = handler({}, async ({ req }) => {
  await benchmarkService.deleteBenchmark(routeParam(req), req.user?.id, req.projectId);
  return respond(undefined, { message: 'Benchmark deleted successfully' });
});
