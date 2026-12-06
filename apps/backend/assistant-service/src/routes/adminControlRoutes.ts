import { validateRequest } from '@visin/backend-core';
import { Router } from 'express';
import {
  globalPolicyBodySchema,
  policyParamsSchema,
  runParamsSchema,
  runsQuerySchema,
  userPolicyBodySchema
} from '../validation/adminControlSchemas';
import { platformProfileInput } from '../validation/assistantSchemas';
import * as controller from '../controllers/adminControlController';
import { requireAdmin } from '../middleware/requireAdmin';
import { createAssistantRateLimits } from './rateLimits';

/** Platform-admin controls Admin forwards to: Vivi access policies (global and per account), runs and Vivi's profile. */
export function createAdminControlRoutes() {
  const router = Router();
  const { writeLimit } = createAssistantRateLimits();
  router.use('/admin', requireAdmin);
  // The global policy, and one account's override of it.
  router.get('/admin/policies', controller.getPolicy);
  router.get('/admin/policies/:id', validateRequest({ params: policyParamsSchema }), controller.getPolicy);
  router.put('/admin/policies', writeLimit, validateRequest({ body: globalPolicyBodySchema }), controller.savePolicy);
  router.put(
    '/admin/policies/:id',
    writeLimit,
    validateRequest({ params: policyParamsSchema, body: userPolicyBodySchema }),
    controller.savePolicy
  );
  router.get('/admin/runs', validateRequest({ query: runsQuerySchema }), controller.listRuns);
  router.post('/admin/runs/:id/cancel', writeLimit, validateRequest({ params: runParamsSchema }), controller.cancelRun);
  // The platform assistant's name and public page (Vivi), whoever created it.
  router.get('/admin/profile', controller.getPlatformProfile);
  router.put('/admin/profile', writeLimit, validateRequest({ body: platformProfileInput }), controller.savePlatformProfile);
  return router;
}
