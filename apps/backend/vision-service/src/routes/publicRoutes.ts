import express from 'express';
import { createRateLimiter } from '@visin/backend-core';
import {
  getPublicBadge,
  getPublicEvaluation,
  getPublicLeaderboard,
  getPublicLeaderboards
} from '../controllers/publicLeaderboardController';
import { getPublicActivity } from '../controllers/publicActivityController';
import { getLeaderboardShare, getPaperShare, getProjectShare, getSitemap } from '../controllers/publicShareController';
import { getPublicPapers } from '../controllers/paperController';
import { getPublicFindings, getPublicProjects } from '../controllers/publicExploreController';
import {
  getPublicPaper,
  getPublicProject,
  getPublicTrainings,
  getPublicTrainingSummary,
  getPublicVisualizations
} from '../controllers/publicReadController';

const router = express.Router();

// A badge is embedded in READMEs and model cards, and fetched for every view by a few shared proxies, so it has a limit
// of its own, well above the pages', and may be kept for a minute by whoever fetches it (see the controller). What a
// withdrawal leaves behind is bounded by that minute; the pages below are never kept.
router.get(
  '/badges/:slug/:version/:checkpointKey.svg',
  createRateLimiter({ windowMs: 60_000, max: 1200 }),
  getPublicBadge
);

// Anonymous, so rate limited by client address; and never cached by anyone, so a withdrawal is not left standing in a
// browser, a proxy or a CDN. The server remembers what it computed (`publicCache.ts`) and forgets it on every change.
router.use(createRateLimiter({ windowMs: 60_000, max: 120 }));
router.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

router.get('/leaderboards', getPublicLeaderboards);
router.get('/leaderboards/:slug/:version', getPublicLeaderboard);
router.get('/evaluations/:id', getPublicEvaluation);
// What a chat or a feed unfurls for a link to a public project (and sends people on to the app), and the sitemap the
// app's robots.txt points search engines at. Both are 404 where this deployment has no app address configured.
router.get('/share/projects/:id', getProjectShare);
router.get('/share/leaderboards/:slug/:version', getLeaderboardShare);
router.get('/share/papers/:id', getPaperShare);
router.get('/sitemap.xml', getSitemap);
// The public project catalogue behind Explore: paged, with owners and run counts, the same for everyone.
router.get('/projects', getPublicProjects);
router.get('/projects/:id', getPublicProject);
router.get('/trainings', getPublicTrainings);
router.get('/trainings/:id/summary', getPublicTrainingSummary);
router.get('/visualizations/training/:training_uuid', getPublicVisualizations);
// The public papers: a search, a person's or a project's, a page. The same for everyone who asks.
router.get('/papers', getPublicPapers);
router.get('/papers/:id', getPublicPaper);
// The latest findings in public projects, for the same page's side panel.
router.get('/findings', getPublicFindings);
// What a person or a group has been doing in public, derived on each request (so never stale, and a project made
// private is gone from it at once). See the service.
router.get('/activity', getPublicActivity);

export default router;
