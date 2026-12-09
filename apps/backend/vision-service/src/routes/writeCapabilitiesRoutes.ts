import { Router } from 'express';
import { authenticateToken, optionalAuth } from '@visin/backend-core';
import { getCapabilities, getGroups } from '../controllers/writeCapabilitiesController';

const router = Router();
// Browser-session capabilities. API credentials retain their own scope checks
// on resource routes; this endpoint never authenticates a user API key.
router.get('/', optionalAuth, getCapabilities);
router.get('/groups', authenticateToken, getGroups);

export default router;
