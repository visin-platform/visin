import { Router } from 'express';
import { createRateLimiter } from '@visin/backend-core';
import * as guest from '../controllers/guestController';

export function createGuestRoutes() {
  const router = Router();
  router.use(createRateLimiter({ windowMs: 60000, max: 120 }));
  const sessionLimit = createRateLimiter({ windowMs: 60000, max: 20 });
  const questionLimit = createRateLimiter({ windowMs: 60000, max: 20 });
  const projectSearchLimit = createRateLimiter({ windowMs: 60000, max: 60 });
  router.get('/capabilities', guest.capabilities);
  router.get('/projects', projectSearchLimit, guest.projects);
  router.post('/session', sessionLimit, guest.startSession);
  router.get('/runs/:id', guest.getRun);
  router.post('/questions', questionLimit, guest.askQuestion);
  return router;
}
