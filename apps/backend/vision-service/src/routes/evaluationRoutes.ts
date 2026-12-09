import express from 'express';
import {
  approveEvaluation,
  compareJudges,
  getJudgeDisagreements,
  getReferenceEvaluation,
  verifyEvaluation,
  checkEvaluation,
  createEvaluation,
  getEvaluation,
  getEvaluationByUuid,
  getEvaluations,
  getRecordedLeaderboard,
  hideEvaluation,
  promoteEvaluation,
  publishEvaluation,
  restoreEvaluation,
  trashEvaluation,
  unhideEvaluation,
  withdrawEvaluation
} from '../controllers/evaluationController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads are scoped to the projects the caller can read, signed in or not; writes need a login.
// Static paths before `/:id`.
router.get('/', optionalAuth, getEvaluations);
router.get('/leaderboard', optionalAuth, getRecordedLeaderboard);
router.get('/uuid/:uuid', optionalAuth, getEvaluationByUuid);
router.post('/check', authenticateToken, checkEvaluation);
router.post('/promote', authenticateToken, promoteEvaluation);
router.post('/', authenticateToken, createEvaluation);
router.get('/:id/compare/:otherId', optionalAuth, compareJudges);
router.get('/:id/reference', optionalAuth, getReferenceEvaluation);
router.get('/:id/disagreements/:otherId', optionalAuth, getJudgeDisagreements);
router.get('/:id', optionalAuth, getEvaluation);
router.delete('/:id', authenticateToken, trashEvaluation);
router.post('/:id/restore', authenticateToken, restoreEvaluation);
router.post('/:id/publish', authenticateToken, publishEvaluation);
router.post('/:id/verification', authenticateToken, verifyEvaluation);
router.post('/:id/withdraw', authenticateToken, withdrawEvaluation);
// A manager of the suite's own project decides what stands on its public leaderboard.
router.post('/:id/approve', authenticateToken, approveEvaluation);
router.post('/:id/hide', authenticateToken, hideEvaluation);
router.post('/:id/unhide', authenticateToken, unhideEvaluation);

export default router;
