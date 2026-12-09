import { Router } from 'express';
import { requireInternalServiceToken } from '@visin/backend-core';
import * as ctrl from '../controllers/internalController';

const router = Router();

// Service-to-service only: these answer with storage file ids and JSON content.
router.use(requireInternalServiceToken);

router.get('/datasets', ctrl.listDatasets);
router.get('/groups/:groupId/owned', ctrl.getOwnedByGroup);
// Before `/:id`, which would otherwise read "ids" as a dataset id.
router.post('/datasets/resolve', ctrl.resolveDataset);
// Cover pictures by id, for a service that lists projects: only those the reader may see.
router.post('/datasets/covers', ctrl.datasetCovers);
router.get('/datasets/ids', ctrl.listIds);
router.get('/datasets/:id', ctrl.getDataset);
router.get('/datasets/:id/permission', ctrl.getPermission);
router.get('/datasets/:id/items', ctrl.listItems);
router.get('/datasets/:id/json-fields', ctrl.jsonFields);
router.get('/datasets/:id/manifest', ctrl.getManifest);
// A hold is another service's claim on the dataset's files (a label job showing
// them); while any exist, delete / replace zip / re-import are refused.
router.put('/datasets/:id/holds/:service/:ref', ctrl.addHold);
router.delete('/datasets/:id/holds/:service/:ref', ctrl.removeHold);

export default router;
