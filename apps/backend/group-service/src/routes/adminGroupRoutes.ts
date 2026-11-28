import { Router } from 'express';
import { authenticateToken, BadRequestError, createRateLimiter, ForbiddenError } from '@visin/backend-core';
import * as admin from '../controllers/adminGroupController';
import { isActiveAdmin } from '../services/adminGroupService';
import { isObjectId } from '../validation/adminGroupInput';
export function createAdminGroupRoutes() {
  const router = Router();
  /**
   * Per administrator, not per address: behind the admin gateway every request arrives from the gateway's address, so
   * a per-address limit would make all administrators share one small bucket. Sized for a person using the pages.
   */
  const adminLimit = createRateLimiter({
    windowMs: 60_000,
    max: 300,
    // After authentication, so there is always an administrator to count against.
    keyGenerator: (req) => `admin:${(req as unknown as { user: { id: string } }).user.id}`
  });
  router.use(authenticateToken, adminLimit);
  router.use(async (req, _res, next) => {
    if (!isObjectId(req.user?.id) || !(await isActiveAdmin(req.user.id)))
      throw new ForbiddenError('Platform administrator required');
    if (req.method !== 'GET') {
      const origin = req.get('origin');
      if (
        origin &&
        !(process.env.CORS_ORIGIN || '')
          .split(',')
          .map((s) => s.trim())
          .includes(origin)
      )
        throw new ForbiddenError('Untrusted administrator origin');
      if (!req.is('application/json')) throw new BadRequestError('Use application/json');
    }
    next();
  });
  router.get('/groups/:id', admin.getGroup);
  router.all('/memberships/:groupId/:userId', admin.changeMembership);
  return router;
}
