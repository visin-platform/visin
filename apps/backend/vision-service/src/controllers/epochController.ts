import { created, handler, reply, respond, routeParam } from '@visin/backend-core';
import * as epochService from '../services/epochService';
import {
  createEpochBodySchema,
  createEpochFromJsonBodySchema,
  createEpochsBatchBodySchema,
  getEpochsByTrainingQuerySchema,
  updateEpochBodySchema
} from '../validation/epochSchemas';

export const getEpochsByTraining = handler({ query: getEpochsByTrainingQuerySchema }, ({ query, req }) =>
  epochService.getEpochsByTraining(routeParam(req, 'trainingId'), query, req.user?.id)
);

export const getEpochById = handler({}, ({ req }) => epochService.getEpochById(routeParam(req), req.user?.id));

export const getEpochByUuid = handler({}, ({ req }) =>
  epochService.getEpochByUuid(routeParam(req, 'uuid'), req.user?.id)
);

export const createEpoch = handler({ body: createEpochBodySchema }, async ({ body, req }) =>
  created(await epochService.createEpoch(body, req.user?.id, req.projectId), 'Epoch created successfully')
);

export const updateEpoch = handler({ body: updateEpochBodySchema }, async ({ body, req }) =>
  respond(await epochService.updateEpoch(routeParam(req), body, req.user?.id, req.projectId), {
    message: 'Epoch updated successfully'
  })
);

// Delete epoch (soft delete, with its test results)
export const deleteEpoch = handler({}, async ({ req }) => {
  await epochService.deleteEpoch(routeParam(req), req.user?.id, req.projectId);
  return respond(undefined, { message: 'Epoch deleted successfully' });
});

// Create epoch from JSON file (accepts training_uuid and looks up trainingId, or accepts trainingId directly)
export const createEpochFromJson = handler({ body: createEpochFromJsonBodySchema }, async ({ body, req }) =>
  created(await epochService.createEpochFromJson(body, req.user?.id, req.projectId), 'Epoch created successfully')
);

export const createEpochsBatch = handler({ body: createEpochsBatchBodySchema }, async ({ body, req, res }) => {
  const result = await epochService.createEpochsBatch(body, req.user?.id, req.projectId);
  reply(
    res,
    { message: `${result.epochs.length} epochs created successfully`, data: result.epochs, existing: result.existing },
    201
  );
});
