import { Router } from 'express';
import { authenticateToken } from '@visin/backend-core';
import * as ctrl from '../controllers/jobController';
import * as taskCtrl from '../controllers/taskController';

const router = Router();

// Reads enforce job visibility; everything that changes one, leases a
// task, or emits collected labels carries `authenticateToken` so an anonymous
// caller is turned away at the door rather than inside a controller.
router.post('/', authenticateToken, ctrl.createJob);
router.get('/', ctrl.listJobs);
// Static, so it must be declared before `/:id`.
router.get('/formats', ctrl.listFormats);
router.get('/:id', ctrl.getJob);
router.put('/:id/visibility', authenticateToken, ctrl.setJobVisibility);
router.put('/:id/model-mapping', authenticateToken, ctrl.setModelClassMapping);
// Destructive: job + tasks + answers. `archive` only hides a job from workers.
router.delete('/:id', authenticateToken, ctrl.deleteJob);
router.post('/:id/materialize', authenticateToken, ctrl.materializeTasks);
router.post('/:id/activate', authenticateToken, ctrl.activateJob);
router.post('/:id/pause', authenticateToken, ctrl.pauseJob);
router.post('/:id/resume', authenticateToken, ctrl.resumeJob);
router.post('/:id/archive', authenticateToken, ctrl.archiveJob);
router.post('/:id/next', authenticateToken, taskCtrl.nextTask);
// Stepping through the job's frames in order — public, unlike `next`, which
// takes a lease and therefore needs a labeler to lease to.
router.get('/:id/tasks/at/:index', taskCtrl.getTaskAtIndex);
// The collected labels themselves, not progress about them: stays admin-only.
router.get('/:id/export', authenticateToken, ctrl.exportJob);
// The body is the labels zip itself; `dryRun=true` reports what would be imported.
router.post('/:id/import', authenticateToken, ctrl.importLabels);
router.get('/:id/stats', ctrl.jobStats);

export default router;
