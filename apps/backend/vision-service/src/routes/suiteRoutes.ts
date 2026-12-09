import express from 'express';
import {
  checkSuite,
  createSuite,
  getSuite,
  getSuiteLeaderboard,
  getSuiteSubmissions,
  getSuites,
  updateSuite
} from '../controllers/suiteController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads work signed out (a public suite is a protocol anyone may run); writes need a login.
router.get('/', optionalAuth, getSuites);
router.get('/:slug/:version', optionalAuth, getSuite);
router.get('/:slug/:version/leaderboard', optionalAuth, getSuiteLeaderboard);
router.get('/:slug/:version/submissions', authenticateToken, getSuiteSubmissions);
router.post('/', authenticateToken, createSuite);
router.post('/check', authenticateToken, checkSuite);
router.patch('/:slug/:version', authenticateToken, updateSuite);

export default router;
