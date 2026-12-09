import express from 'express';
import {
  heartbeatTraining,
  getTrainings,
  getTrainingById,
  getTrainingByUuid,
  getTrainingWithEpochs,
  getTrainingTags,
  createTraining,
  updateTraining,
  deleteTraining,
  getDeletedTrainings,
  restoreTraining,
  getTrainingStats,
  compareTrainings,
  addTrainingModel,
  createTrainingModelUpload,
  getModelOutputs,
  downloadTrainingModel,
  removeTrainingModel,
  setTrainingModelDemo,
  getModelCard,
  getSummary,
  getBest
} from '../controllers/trainingController';
import { getConfigsByTraining } from '../controllers/configController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';
import { getRunSamples, postRunSamples } from '../controllers/runSampleController';

const router = express.Router();

router.get('/:id/samples', optionalAuth, getRunSamples);
router.post('/:id/samples', authenticateToken, postRunSamples);

// Reads are public + private (optional auth); writes require a logged-in owner.
router.get('/uuid/:uuid', optionalAuth, getTrainingByUuid);
router.get('/:id/epochs', optionalAuth, getTrainingWithEpochs);
router.get('/:id/summary', optionalAuth, getSummary);
router.get('/:id/model-card', optionalAuth, getModelCard);
router.get('/:id/configs', optionalAuth, getConfigsByTraining);
router.get('/best', optionalAuth, getBest);
router.get('/stats', optionalAuth, getTrainingStats);
// Before '/:id', or 'tags' reads as a training id.
router.get('/tags', optionalAuth, getTrainingTags);
// A recovery list, never public: only runs the caller could restore.
router.get('/deleted', authenticateToken, getDeletedTrainings);
router.get('/', optionalAuth, getTrainings);
router.get('/:id', optionalAuth, getTrainingById);
router.post('/', authenticateToken, createTraining);
router.put('/:id', authenticateToken, updateTraining);
router.delete('/:id', authenticateToken, deleteTraining);
router.post('/:id/heartbeat', authenticateToken, heartbeatTraining);
// A model file is uploaded first, then claimed by the link; a link to a Hub repo is only the second call.
router.post('/:id/models/upload-url', authenticateToken, createTrainingModelUpload);
router.post('/:id/models', authenticateToken, addTrainingModel);
router.get('/:id/models/:modelId/file', optionalAuth, downloadTrainingModel);
router.get('/:id/models/:modelId/outputs', optionalAuth, getModelOutputs);
router.patch('/:id/models/:modelId', authenticateToken, setTrainingModelDemo);
router.delete('/:id/models/:modelId', authenticateToken, removeTrainingModel);
router.post('/:id/restore', authenticateToken, restoreTraining);
router.post('/compare', optionalAuth, compareTrainings);

export default router;
