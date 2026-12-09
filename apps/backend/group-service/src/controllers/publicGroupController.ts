import { Request, Response } from 'express';
import { appLink, escapeHtml, excerpt, handler, NotFoundError, sendSharePage, routeParam } from '@visin/backend-core';
import {
  getGroupPicture,
  getPublicGroup,
  listPublicGroupHandles,
  listPublicGroups,
  lookupPublicGroups,
  searchPublicGroups
} from '../services/groupService';
import {
  directoryQuerySchema,
  groupsSearchQuerySchema,
  handleParamsSchema,
  publicGroupsBodySchema
} from '../validation/groupSchemas';

/** A group's public page, for anyone. */
export const getPublic = handler({ params: handleParamsSchema }, ({ params }) => getPublicGroup(params.handle));

/** Names and handles for the owners of what other services list. Groups without a public page are left out. */
export const lookupPublic = handler({ body: publicGroupsBodySchema }, ({ body }) => lookupPublicGroups(body.ids));

/** Groups with a public page, found by the start of their handle or name. */
export const searchPublic = handler({ query: groupsSearchQuerySchema }, ({ query }) =>
  searchPublicGroups(query.q, query.limit)
);

/**
 * The page a link to a group's public page unfurls from, which sends people on to the app. A group whose page is off,
 * that was deleted or never existed, and a deployment with no app address, all answer the same: nothing to share.
 */
export const getShare = async (req: Request, res: Response): Promise<void> => {
  const handle = routeParam(req, 'handle');
  const url = appLink(`/g/${encodeURIComponent(handle)}`);
  if (!url) throw new NotFoundError('Nothing to share here');
  const group = await getPublicGroup(handle).catch((error: unknown) => {
    if (error instanceof NotFoundError) throw new NotFoundError('Nothing to share here');
    throw error;
  });
  sendSharePage(res, {
    url,
    title: group.name,
    description: group.description ? excerpt(group.description) : 'A group on Visin',
    image: group.picture ?? appLink('/og-image.jpg')
  });
};

/** Every group with a public page, a page at a time: the app's directory of groups. */
export const listPublic = handler({ query: directoryQuerySchema }, async ({ query, res }) => {
  res.set('Cache-Control', 'no-store');
  return listPublicGroups(query.page, query.limit);
});

const SITEMAP_LIMIT = 5000;

/**
 * The addresses of public group pages, for the sitemap the app's robots.txt points search engines at. Checked on every
 * request and never kept, so a page that is turned off is gone from it at once. 404 where there is no app address.
 */
export const getSitemap = async (_req: Request, res: Response): Promise<void> => {
  if (!appLink('/')) throw new NotFoundError('Nothing to share here');
  const handles = await listPublicGroupHandles(SITEMAP_LIMIT);
  const addresses = [
    appLink('/people/groups')!,
    ...handles.map((handle) => appLink(`/g/${encodeURIComponent(handle)}`)!)
  ];
  const rows = addresses.map((address) => `  <url><loc>${escapeHtml(address)}</loc></url>`);
  res
    .status(200)
    .set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' })
    .send(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...rows,
        '</urlset>',
        ''
      ].join('\n')
    );
};

/**
 * A group's picture, for anyone: what an `<img>` on its public page loads. A group with no public page, with no picture
 * or that is gone all answer the same 404. Always revalidated (an ETag, so an unchanged picture is a 304), and so never
 * left standing in a browser or proxy after the page is turned off.
 */
export const getPicture = async (req: Request, res: Response): Promise<void> => {
  const { data, contentType, updatedAt } = await getGroupPicture(routeParam(req, 'groupId'));
  const etag = `"${updatedAt.getTime()}"`;
  res.set({
    'Cache-Control': 'no-cache',
    ETag: etag,
    // Served from this service's own origin, so it can only ever be an image: no sniffing, and nothing it could run.
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox"
  });
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }
  res.status(200).send(data);
};
