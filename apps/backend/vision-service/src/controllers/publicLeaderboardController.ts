import { handler, routeParam } from '@visin/backend-core';
import {
  leaderboardPageQuerySchema,
  leaderboardQuerySchema,
  publicBadgeParamsSchema,
  publicBadgeQuerySchema,
  publicLeaderboardParamsSchema
} from '../validation/evaluationSchemas';
import * as publicService from '../services/publicLeaderboardService';

// Nothing here reads `req.user`: the public view is the same for everyone.

export const getPublicLeaderboards = handler({ query: leaderboardPageQuerySchema }, ({ query }) =>
  publicService.listPublicLeaderboards(query)
);

export const getPublicLeaderboard = handler(
  { params: publicLeaderboardParamsSchema, query: leaderboardQuerySchema },
  ({ params, query }) => publicService.getPublicLeaderboard(params.slug, params.version, query)
);

export const getPublicEvaluation = handler({}, ({ req }) => publicService.getPublicEvaluation(routeParam(req)));

/** A badge is an image anyone may embed: it carries nothing the public leaderboard page does not. */
export const getPublicBadge = handler(
  { params: publicBadgeParamsSchema, query: publicBadgeQuerySchema },
  async ({ params, query, res }) => {
    const svg = await publicService.getPublicBadge(params.slug, params.version, params.checkpointKey, query.project);
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
    res.send(svg);
  }
);
