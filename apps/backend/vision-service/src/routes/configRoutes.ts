import express from 'express';
import {
  getAllConfigs,
  getConfigById,
  getConfigByUuid,
  createConfig,
  createConfigFromJson
} from '../controllers/configController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Configs are a shared library, so reads stay public, except a config only
// private trainings use (see configService). Writes require a logged-in user.
// More specific routes first!
router.get('/uuid/:uuid', optionalAuth, getConfigByUuid);
router.get('/', optionalAuth, getAllConfigs);
router.get('/:id', optionalAuth, getConfigById);

// Create routes
router.post('/upload', authenticateToken, createConfigFromJson);
router.post('/', authenticateToken, createConfig);

export default router;
