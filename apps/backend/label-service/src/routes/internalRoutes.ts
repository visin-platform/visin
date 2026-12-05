import { Router } from 'express';
import { asyncHandler, requireInternalServiceToken } from '@visin/backend-core';
import * as ctrl from '../controllers/internalController';

const router = Router();

// Service-to-service only: this deletes labels without asking who may.
router.use(requireInternalServiceToken);

// For dataset-service, before it deletes a dataset's files for good.
router.delete('/datasets/:datasetId/jobs', asyncHandler(ctrl.deleteDatasetJobs));

export default router;
