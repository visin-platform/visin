import { Router } from 'express';
import { createRateLimiter } from '@visin/backend-core';
import {
  getPublic,
  getShare,
  getPicture,
  getSitemap,
  listPublic,
  searchPublic
} from '../controllers/publicGroupController';

const router = Router();

/** Read by anyone, so a crawler gets a budget of its own rather than the shared one. */
const publicLimiter = createRateLimiter({ max: 120 });

router.get('/directory', publicLimiter, listPublic);
// What a public page's `<img>` loads: anyone, so a budget of its own like the other public reads.
router.get('/avatars/:groupId', createRateLimiter({ max: 600 }), getPicture);
router.get('/sitemap.xml', publicLimiter, getSitemap);
router.get('/groups', publicLimiter, searchPublic);
router.get('/share/groups/:handle', publicLimiter, getShare);
router.get('/groups/:handle', publicLimiter, getPublic);

export default router;
