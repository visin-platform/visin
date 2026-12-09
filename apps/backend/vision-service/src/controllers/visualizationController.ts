import { created, handler, respond, routeParam } from '@visin/backend-core';
import * as visualizationService from '../services/visualizationService';
import {
  createVisualizationBodySchema,
  getVisualizationsByEpochQuerySchema,
  getVisualizationsByTrainingQuerySchema,
  getVisualizationTypesQuerySchema,
  getVisualizationUploadUrlBodySchema
} from '../validation/visualizationSchemas';

/**
 * Get upload signed URL for visualization image
 */
export const getVisualizationUploadUrl = handler({ body: getVisualizationUploadUrlBodySchema }, ({ body, req }) =>
  visualizationService.getVisualizationUploadUrl(body, req.user?.id, req.projectId)
);

/**
 * Create visualization record after successful upload
 */
export const createVisualization = handler({ body: createVisualizationBodySchema }, async ({ body, req }) =>
  created(
    await visualizationService.createVisualization(body, req.user?.id, req.projectId),
    'Visualization created successfully'
  )
);

export const getVisualizationByUuid = handler({}, ({ req }) =>
  visualizationService.getVisualizationByUuid(routeParam(req, 'visualization_uuid'), req.user?.id)
);

export const deleteVisualization = handler({}, async ({ req }) => {
  await visualizationService.deleteVisualization(routeParam(req, 'visualization_uuid'), req.user?.id, req.projectId);
  return respond(undefined, { message: 'Visualization deleted successfully' });
});

export const getVisualizationsByEpoch = handler({ query: getVisualizationsByEpochQuerySchema }, ({ query, req }) =>
  visualizationService.getVisualizationsByEpoch(routeParam(req, 'epoch_uuid'), query.type, req.user?.id)
);

export const getVisualizationsByTraining = handler(
  { query: getVisualizationsByTrainingQuerySchema },
  ({ query, req }) =>
    visualizationService.getVisualizationsByTraining(routeParam(req, 'training_uuid'), query, req.user?.id)
);

/** Per visible training: visualization counts and epochs by type, without images. */
export const getVisualizationSummary = handler({}, async ({ req }) => ({
  trainings: await visualizationService.getVisualizationSummary(req.user?.id)
}));

/**
 * Get visualization types (distinct types across all visualizations)
 */
export const getVisualizationTypes = handler({ query: getVisualizationTypesQuerySchema }, async ({ query, req }) => ({
  types: await visualizationService.getVisualizationTypes(query.training_uuid, query.epoch_uuid, req.user?.id)
}));
