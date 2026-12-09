import express from 'express';
import {
  getEpochsByTraining,
  getEpochById,
  getEpochByUuid,
  createEpoch,
  createEpochFromJson,
  updateEpoch,
  deleteEpoch,
  createEpochsBatch
} from '../controllers/epochController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads are public + private (optional auth, scoped to the parent training's
// project); writes require a logged-in user with access to that project.
router.get('/training/:trainingId', optionalAuth, getEpochsByTraining);
router.get('/:id', optionalAuth, getEpochById);
router.get('/uuid/:uuid', optionalAuth, getEpochByUuid);
router.post('/', authenticateToken, createEpoch);
router.post('/upload', authenticateToken, createEpochFromJson);
router.post('/batch', authenticateToken, createEpochsBatch);
router.put('/:id', authenticateToken, updateEpoch);
router.delete('/:id', authenticateToken, deleteEpoch);

export default router;
