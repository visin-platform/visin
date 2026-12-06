import { ok, routeParam } from '@visin/backend-core';
import { Request, Response } from 'express';
import * as visualizationService from '../services/visualizationService';
import type {
  GetVisualizationsByTrainingQuery,
  GetVisualizationsByEpochQuery,
  GetVisualizationTypesQuery
} from '../validation/visualizationSchemas';

/**
 * Get upload signed URL for visualization image
 */
export const getVisualizationUploadUrl = async (req: Request, res: Response): Promise<void> => {
  const { epoch_uuid, filename, type, mimetype, visualization_uuid } = req.body;

  const data = await visualizationService.getVisualizationUploadUrl(
    { epoch_uuid, filename, type, mimetype, visualization_uuid },
    req.user?.id,
    req.projectId
  );

  ok(res, data, 200);
};

/**
 * Create visualization record after successful upload
 */
export const createVisualization = async (req: Request, res: Response): Promise<void> => {
  const visualization = await visualizationService.createVisualization(req.body, req.user?.id, req.projectId);

  res.status(201).json({
    success: true,
    message: 'Visualization created successfully',
    data: visualization
  });
};

/**
 * Get visualization by UUID
 */
export const getVisualizationByUuid = async (req: Request, res: Response): Promise<void> => {
  const visualization_uuid = routeParam(req, 'visualization_uuid');

  const data = await visualizationService.getVisualizationByUuid(visualization_uuid, req.user?.id);

  ok(res, data, 200);
};

/**
 * Delete visualization
 */
export const deleteVisualization = async (req: Request, res: Response): Promise<void> => {
  const visualization_uuid = routeParam(req, 'visualization_uuid');

  await visualizationService.deleteVisualization(visualization_uuid, req.user?.id, req.projectId);

  res.status(200).json({
    success: true,
    message: 'Visualization deleted successfully'
  });
};

/**
 * Get visualizations by epoch UUID
 */
export const getVisualizationsByEpoch = async (req: Request, res: Response): Promise<void> => {
  const epoch_uuid = routeParam(req, 'epoch_uuid');
  const { type } = req.query as unknown as GetVisualizationsByEpochQuery;

  const data = await visualizationService.getVisualizationsByEpoch(epoch_uuid, type, req.user?.id);

  ok(res, data, 200);
};

/**
 * Get visualizations by training UUID
 */
export const getVisualizationsByTraining = async (req: Request, res: Response): Promise<void> => {
  const training_uuid = routeParam(req, 'training_uuid');
  const filters = req.query as unknown as GetVisualizationsByTrainingQuery;

  const data = await visualizationService.getVisualizationsByTraining(training_uuid, filters, req.user?.id);

  ok(res, data, 200);
};

/** Per visible training: visualization counts and epochs by type, without images. */
export const getVisualizationSummary = async (req: Request, res: Response): Promise<void> => {
  const trainings = await visualizationService.getVisualizationSummary(req.user?.id);

  ok(res, { trainings }, 200);
};

/**
 * Get visualization types (distinct types across all visualizations)
 */
export const getVisualizationTypes = async (req: Request, res: Response): Promise<void> => {
  const { training_uuid, epoch_uuid } = req.query as unknown as GetVisualizationTypesQuery;

  const types = await visualizationService.getVisualizationTypes(training_uuid, epoch_uuid, req.user?.id);

  ok(res, {
    types
  }, 200);
};
