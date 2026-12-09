import { Router } from 'express';
import { requireInternalServiceToken } from '@visin/backend-core';
import { lookupPublic } from '../controllers/publicGroupController';

const router = Router();

// Service callers only: vision- and dataset-service, naming the owners of what they list.
router.post('/public', requireInternalServiceToken, lookupPublic);

export default router;
