import { created, handler, respond, routeParam } from '@visin/backend-core';
import * as comparisonExport from '../services/comparisonExportService';
import * as comparisonService from '../services/comparisonService';
import {
  createComparisonBodySchema,
  exportComparisonQuerySchema,
  getComparisonsQuerySchema,
  getComparisonStatsQuerySchema,
  updateComparisonBodySchema
} from '../validation/comparisonSchemas';

export const getComparisons = handler({ query: getComparisonsQuerySchema }, ({ query, req }) =>
  comparisonService.getComparisons(query, req.user?.id)
);

export const getComparisonById = handler({}, ({ req }) =>
  comparisonService.getComparisonById(routeParam(req), req.user?.id)
);

export const getComparisonByUuid = handler({}, ({ req }) =>
  comparisonService.getComparisonByUuid(routeParam(req, 'uuid'), req.user?.id)
);

export const createComparison = handler({ body: createComparisonBodySchema }, async ({ body, req }) =>
  created(
    await comparisonService.createComparison(body, req.user?.id, req.projectId),
    'Comparison created successfully'
  )
);

export const getComparisonStats = handler({ query: getComparisonStatsQuerySchema }, ({ query, req }) =>
  comparisonService.getComparisonStats(query, req.user?.id)
);

export const updateComparison = handler({ body: updateComparisonBodySchema }, async ({ body, req }) =>
  respond(await comparisonService.updateComparison(routeParam(req), body, req.user?.id), {
    message: 'Comparison updated successfully'
  })
);

// Delete comparison (soft delete)
export const deleteComparison = handler({}, async ({ req }) => {
  await comparisonService.deleteComparison(routeParam(req), req.user?.id);
  return respond(undefined, { message: 'Comparison deleted successfully' });
});

// A comparison of trainings as a spreadsheet file
export const exportComparison = handler({ query: exportComparisonQuerySchema }, async ({ query, req, res }) => {
  const file = await comparisonExport.exportComparison(routeParam(req), req.user?.id, query.format);
  res.setHeader('Content-Type', file.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.send(file.body);
});
