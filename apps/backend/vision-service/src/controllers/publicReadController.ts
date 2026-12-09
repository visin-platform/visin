import { handler, routeParam } from '@visin/backend-core';
import * as paperService from '../services/paperService';
import * as projectService from '../services/projectService';
import { trainingService } from '../services/trainingService';
import { getTrainingSummary } from '../services/trainingSummaryService';
import * as visualizationService from '../services/visualizationService';
import { getTrainingsQuerySchema } from '../validation/trainingSchemas';
import { getVisualizationsByTrainingQuerySchema } from '../validation/visualizationSchemas';
import { listTrainingsFor } from './trainingController';

// The signed-out view of what the signed-in routes read: no user is passed on, so only public work is found.

export const getPublicProject = handler({}, ({ req }) =>
  projectService.getProjectByIdOrSlug(routeParam(req), undefined)
);

export const getPublicTrainings = handler({ query: getTrainingsQuerySchema }, ({ query }) =>
  listTrainingsFor(trainingService, undefined, query)
);

export const getPublicTrainingSummary = handler({}, ({ req }) => getTrainingSummary(routeParam(req), undefined));

export const getPublicVisualizations = handler({ query: getVisualizationsByTrainingQuerySchema }, ({ query, req }) =>
  visualizationService.getVisualizationsByTraining(routeParam(req, 'training_uuid'), query, undefined)
);

export const getPublicPaper = handler({}, ({ req }) => paperService.getPaper(routeParam(req), undefined));
