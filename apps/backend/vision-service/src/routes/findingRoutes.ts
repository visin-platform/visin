import express from 'express';
import {
  createFinding,
  deleteFinding,
  exportFinding,
  getFindingById,
  getFindings
} from '../controllers/findingController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads follow the project: a finding on a public project is public, one on a
// private project is invisible. Writes require a signed-in owner.
router.get('/', optionalAuth, getFindings);
router.get('/:id', optionalAuth, getFindingById);
// Safe to declare after `/:id`: that route matches a single segment, so it
// never swallows this two-segment path.
router.get('/:id/latex', optionalAuth, exportFinding);
router.post('/', authenticateToken, createFinding);
router.delete('/:id', authenticateToken, deleteFinding);

export default router;
