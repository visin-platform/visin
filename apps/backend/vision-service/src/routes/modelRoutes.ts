import express from 'express';
import { getModels } from '../controllers/modelRegistryController';
import { optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Public and private runs alike, as the trainings list: what the caller may see.
router.get('/', optionalAuth, getModels);

export default router;
