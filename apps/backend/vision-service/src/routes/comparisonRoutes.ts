import express from 'express';
import {
  getComparisons,
  getComparisonById,
  getComparisonByUuid,
  createComparison,
  getComparisonStats,
  updateComparison,
  deleteComparison,
  exportComparison
} from '../controllers/comparisonController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads are public + private (optional auth, scoped to the comparison's
// project); writes require a logged-in user. More specific routes first!
router.get('/uuid/:uuid', optionalAuth, getComparisonByUuid);
router.get('/stats', optionalAuth, getComparisonStats);
router.get('/', optionalAuth, getComparisons);
router.get('/:id/export', optionalAuth, exportComparison);
router.get('/:id', optionalAuth, getComparisonById);
router.post('/', authenticateToken, createComparison);
router.put('/:id', authenticateToken, updateComparison);
router.delete('/:id', authenticateToken, deleteComparison);

export default router;
