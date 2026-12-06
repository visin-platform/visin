import { Router } from 'express';
import { BadRequestError, createRateLimiter, ForbiddenError } from '@visin/backend-core';
import * as admin from '../controllers/adminController';
import { authenticateToken, requireRole } from '../middleware/authMiddleware';

export function createAdminRoutes() {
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
  router.use(authenticateToken, requireRole('admin'), adminLimit);
  router.use((req, _res, next) => {
    if (req.method !== 'GET') {
      const origin = req.get('origin');
      const allowed = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim());
      if (origin && !allowed.includes(origin)) return next(new ForbiddenError('Untrusted administrator origin'));
      if (!req.is('application/json')) return next(new BadRequestError('Use application/json'));
    }
    next();
  });
  router.get('/users', admin.listUsers);
  router.post('/users', admin.createUser);
  // Declared before `/users/:id`, which would otherwise take "lookup" for an id.
  router.get('/users/lookup', admin.lookupUsers);
  router.get('/users/:id', admin.getUser);
  // The edit is checked inside, after the lease, the administrator and the account: see `updateUser`.
  router.put('/users/:id', admin.updateUser);
  router.post('/users/:id/password', admin.issueRecovery);
  router.get('/users/:id/sessions', admin.listUserSessions);
  router.post('/users/:id/revoke-sessions', admin.revokeAllUserCredentials);
  router.delete('/users/:id/sessions/:sessionId', admin.revokeUserSession);
  router.get('/users/:id/keys', admin.listUserKeys);
  router.delete('/users/:id/keys/:keyId', admin.revokeUserKey);
  router.get('/users/:id/memberships', admin.listUserMemberships);
  return router;
}
