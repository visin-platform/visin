import { Router } from 'express';
import { requireInternalServiceToken } from '@visin/backend-core';
import { getKeyAccess, getOwnedByGroup, getPapersOwnedByGroup } from '../controllers/internalController';

/** Service-to-service only: every route here needs the internal service token. */
const router = Router();
router.use(requireInternalServiceToken);

router.get('/projects/:id/key-access', getKeyAccess);
router.get('/groups/:groupId/owned', getOwnedByGroup);
router.get('/groups/:groupId/owned-papers', getPapersOwnedByGroup);

export default router;
