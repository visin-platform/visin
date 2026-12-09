import { heartbeatTraining as recordHeartbeat } from '../services/trainingHeartbeatService';
import type { Request, Response } from 'express';
import type { z } from '@visin/backend-core';
import { created, handler, logger, respond, routeParam, sendStoredFile } from '@visin/backend-core';
import {
  addModelReference,
  createModelUpload,
  removeModelReference,
  servableModel,
  setModelDemo
} from '../services/trainingModelService';
import { reprDigest } from '../services/visinModels';
import { streamFile } from '../clients/fileServiceClient';
import { getBestRun } from '../services/bestRunService';
import { bestRunQuerySchema } from '../validation/bestRunSchemas';
import { getTrainingSummary } from '../services/trainingSummaryService';
import { buildModelCard } from '../services/modelCardService';
import {
  modelCardQuerySchema,
  modelDemoBodySchema,
  modelLinkSchema,
  modelUploadBodySchema
} from '../validation/artifactSchemas';
import { describeModelOutputs } from '../services/modelOutputsService';
import { trainingService } from '../services/trainingService';
import {
  compareTrainingsBodySchema,
  createTrainingBodySchema,
  getDeletedTrainingsQuerySchema,
  getTrainingsQuerySchema,
  getTrainingStatsQuerySchema,
  getTrainingWithEpochsQuerySchema,
  updateTrainingBodySchema
} from '../validation/trainingSchemas';

/** The list of runs a query asks for, as one caller may see it. Shared with the signed-out list. */
export const listTrainingsFor = (
  service: typeof trainingService,
  userId: string | undefined,
  { page, limit, sortBy, order, dataset, datasetId, ...filters }: z.output<typeof getTrainingsQuerySchema>
) => service.getTrainings(userId, { ...filters, datasetId: datasetId ?? dataset }, { page, limit, sortBy, order });

export const getTrainings = handler({ query: getTrainingsQuerySchema }, ({ query, req }) =>
  listTrainingsFor(trainingService, req.user?.id, query)
);

// Every tag in use on the runs the caller can see
export const getTrainingTags = handler({}, ({ req }) => trainingService.getTrainingTags(req.user?.id));

export const getTrainingById = handler({}, ({ req }) => trainingService.getTrainingById(routeParam(req), req.user?.id));

export const getTrainingByUuid = handler({}, ({ req }) =>
  trainingService.getTrainingByUuid(routeParam(req, 'uuid'), req.user?.id)
);

export const getTrainingWithEpochs = handler({ query: getTrainingWithEpochsQuerySchema }, ({ query, req }) =>
  trainingService.getTrainingWithEpochs(routeParam(req), req.user?.id, query.sortBy, query.order, query.sample)
);

export const createTraining = handler({ body: createTrainingBodySchema }, async ({ body, req }) => {
  // API tokens take precedence over a project named in the body.
  const trainingData = { ...body, projectId: req.projectId || body.projectId };
  return created(await trainingService.createTraining(req.user!.id, trainingData), 'Training created successfully');
});

export const updateTraining = handler({ body: updateTrainingBodySchema }, async ({ body, req }) =>
  respond(await trainingService.updateTraining(routeParam(req), req.user!.id, body), {
    message: 'Training updated successfully'
  })
);

export const deleteTraining = handler({}, async ({ req }) => {
  await trainingService.deleteTraining(routeParam(req), req.user!.id);
  return respond(undefined, { message: 'Training and associated data deleted successfully' });
});

// Get deleted trainings the caller could restore
export const getDeletedTrainings = handler({ query: getDeletedTrainingsQuerySchema }, ({ query, req }) =>
  trainingService.getDeletedTrainings(req.user!.id, { page: query.page, limit: query.limit })
);

// Restore a deleted training with the epochs and test results its delete removed
export const restoreTraining = handler({}, async ({ req }) =>
  respond(await trainingService.restoreTraining(routeParam(req), req.user!.id), {
    message: 'Training restored successfully'
  })
);

export const getTrainingStats = handler({ query: getTrainingStatsQuerySchema }, ({ query, req }) =>
  trainingService.getTrainingStats(req.user?.id, query)
);

export const compareTrainings = handler({ body: compareTrainingsBodySchema }, ({ body, req }) =>
  trainingService.compareTrainings(req.user?.id, body.trainingIds)
);

export const heartbeatTraining = handler({}, ({ req }) => recordHeartbeat(routeParam(req), req.user?.id));

// Link a Hub model to a run
export const addTrainingModel = handler({ body: modelLinkSchema }, async ({ body, req }) => {
  const { created: isNew, models } = await addModelReference(routeParam(req), req.user?.id, body);
  return respond(models, { status: isNew ? 201 : 200 });
});

// Reserve an upload for a model file of this run
export const createTrainingModelUpload = handler({ body: modelUploadBodySchema }, async ({ body, req }) =>
  created(await createModelUpload(routeParam(req), req.user?.id, body))
);

/**
 * A stored model's file as the response, resumable, for a caller that takes one response as the data (a dataspace
 * connector's data plane) and follows no link inside it.
 */
export const downloadTrainingModel = async (req: Request, res: Response): Promise<void> => {
  const training = await trainingService.getTrainingById(routeParam(req), req.user?.id);
  const model = servableModel(training, routeParam(req, 'modelId'));
  // A resume is not a second download: count the request that starts at the beginning.
  if (req.method === 'GET' && (!req.headers.range || /^bytes=0-/.test(req.headers.range))) {
    logger.info('Model downloaded', {
      trainingId: String(training._id),
      modelId: String(model._id),
      format: model.format,
      userId: req.user?.id,
      keyId: req.apiKey?.keyId,
      bytes: model.size
    });
  }
  await sendStoredFile(req, res, {
    filename: model.filename ?? `model.${model.format}`,
    contentType: 'application/octet-stream',
    size: model.size,
    version: model.verifiedAt ?? training.updatedAt,
    headers: { 'Repr-Digest': reprDigest(model.sha256!) },
    open: (range) => streamFile(model.fileId, { range }),
    logContext: { trainingId: String(training._id), modelId: String(model._id) }
  });
};

/** What a stored model produced on its frames, and the scores and provenance of its checkpoint, as JSON. */
export const getModelOutputs = handler({}, async ({ req }) => {
  const training = await trainingService.getTrainingById(routeParam(req), req.user?.id);
  return describeModelOutputs(training, routeParam(req, 'modelId'), req.user?.id);
});

// Unlink a model from a run
export const removeTrainingModel = handler({}, ({ req }) =>
  removeModelReference(routeParam(req), req.user?.id, routeParam(req, 'modelId'))
);

// The README for a Hub model repo, written from what this run recorded
export const getModelCard = handler({ query: modelCardQuerySchema }, async ({ query, req }) => ({
  readme: await buildModelCard(routeParam(req), req.user?.id, query)
}));

// Link, or unlink, a model's demo Space
export const setTrainingModelDemo = handler({ body: modelDemoBodySchema }, ({ body, req }) =>
  setModelDemo(routeParam(req), req.user?.id, routeParam(req, 'modelId'), body.space)
);

// How a run did, in one call
export const getSummary = handler({}, ({ req }) => getTrainingSummary(routeParam(req), req.user?.id));

// The run that did best on a project or a dataset
export const getBest = handler({ query: bestRunQuerySchema }, ({ query, req }) => getBestRun(req.user?.id, query));
