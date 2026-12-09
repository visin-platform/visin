import type { Request, Response } from 'express';
import { handler, routeParam, sendSharePage } from '@visin/backend-core';
import { leaderboardSharePage, paperSharePage, projectSharePage, projectSitemap } from '../services/shareService';
import { publicLeaderboardParamsSchema } from '../validation/evaluationSchemas';

/** The page a link to a public project unfurls from, which sends people on to the app. */
export const getProjectShare = async (req: Request, res: Response): Promise<void> => {
  sendSharePage(res, await projectSharePage(routeParam(req)));
};

/** The public projects' addresses, for search engines. */
export const getSitemap = async (_req: Request, res: Response): Promise<void> => {
  res
    .status(200)
    .set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' })
    .send(await projectSitemap());
};

export const getLeaderboardShare = handler({ params: publicLeaderboardParamsSchema }, async ({ params, res }) => {
  sendSharePage(res, await leaderboardSharePage(params.slug, params.version));
});

/** The page a link to a public paper unfurls from. */
export const getPaperShare = async (req: Request, res: Response): Promise<void> => {
  sendSharePage(res, await paperSharePage(routeParam(req)));
};
