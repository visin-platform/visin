import express from 'express';
import {
  getProjects,
  getProjectByIdOrSlug,
  createProject,
  updateProject,
  deleteProject,
  getProjectDashboardStats,
  listTrashedProjects,
  restoreProject,
  deleteProjectForever,
  transferProject
} from '../controllers/projectController';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

// Reads are public + private (optional auth); writes require a signed-in caller with the permission each needs.
router.get('/', optionalAuth, getProjects);
// Before /:id, which would take "trash" for a slug.
router.get('/trash', authenticateToken, listTrashedProjects);
// `:id` also takes a slug; one name for all three /:id routes keeps them one path in the API docs.
router.get('/:id', optionalAuth, getProjectByIdOrSlug);
router.get('/:id/dashboard-stats', optionalAuth, getProjectDashboardStats);
router.post('/', authenticateToken, createProject);
router.put('/:id', authenticateToken, updateProject);
router.delete('/:id', authenticateToken, deleteProject);
router.post('/:id/restore', authenticateToken, restoreProject);
router.delete('/:id/permanent', authenticateToken, deleteProjectForever);
router.put('/:id/owner', authenticateToken, transferProject);

export default router;
