import { Router } from 'express';
import * as ctrl from '../controllers/meController';

const router = Router();

router.get('/groups', ctrl.myGroups);
router.get('/datasets', ctrl.myDatasets);

export default router;
