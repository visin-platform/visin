import express from 'express';
import {
  getVisualizationUploadUrl,
  createVisualization,
  getVisualizationsByEpoch,
  getVisualizationsByTraining,
  getVisualizationByUuid,
  deleteVisualization,
  getVisualizationTypes,
  getVisualizationSummary
} from '../controllers/visualizationController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads are public + private (optional auth, scoped to the parent training's
// project); writes require a logged-in user.
router.post('/upload-url', authenticateToken, getVisualizationUploadUrl);
router.post('/', authenticateToken, createVisualization);
router.get('/epoch/:epoch_uuid', optionalAuth, getVisualizationsByEpoch);
router.get('/training/:training_uuid', optionalAuth, getVisualizationsByTraining);
// For fetching all visualizations
router.get('/training', optionalAuth, getVisualizationsByTraining);
router.get('/summary', optionalAuth, getVisualizationSummary);
router.get('/types', optionalAuth, getVisualizationTypes);
router.get('/:visualization_uuid', optionalAuth, getVisualizationByUuid);
router.delete('/:visualization_uuid', authenticateToken, deleteVisualization);

export default router;
