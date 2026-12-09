import express, { Router } from 'express';
import { authenticateToken } from '@visin/backend-core';
import * as ctrl from '../controllers/taskController';

const router = Router();

// Looking at a frame is public; labeling it is not.
router.get('/:id', ctrl.getTask);
router.put('/:id/annotation', authenticateToken, ctrl.saveAnnotation);
// The mask is run-length bytes, not JSON (utils/mask.ts): a megapixel frame's
// worth of class indices is a few kilobytes that way.
router.put(
  '/:id/annotation/mask',
  authenticateToken,
  express.raw({ type: 'application/octet-stream', limit: '8mb' }),
  ctrl.saveMask
);
router.delete('/:id/annotation/mask', authenticateToken, ctrl.clearMask);
router.post('/:id/annotation/done', authenticateToken, ctrl.finishDone);
router.post('/:id/annotation/skip', authenticateToken, ctrl.finishSkip);

export default router;
