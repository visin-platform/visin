import { Router } from 'express';
import { getProjectGroups } from '../controllers/projectGroupsController';

const router = Router();
router.post('/', getProjectGroups);

export default router;
