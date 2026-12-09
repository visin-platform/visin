import express from 'express';
import {
  getBenchmarks,
  getBenchmarkById,
  createBenchmark,
  uploadBenchmark,
  getBenchmarkStats,
  updateBenchmark,
  deleteBenchmark
} from '../controllers/benchmarkController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads are public + private (optional auth, scoped to the parent training's
// project); writes require a logged-in user.
router.get('/', optionalAuth, getBenchmarks);
router.get('/stats', optionalAuth, getBenchmarkStats);
router.get('/:id', optionalAuth, getBenchmarkById);
router.post('/', authenticateToken, createBenchmark);
router.post('/upload', authenticateToken, uploadBenchmark);
router.put('/:id', authenticateToken, updateBenchmark);
router.delete('/:id', authenticateToken, deleteBenchmark);

export default router;
