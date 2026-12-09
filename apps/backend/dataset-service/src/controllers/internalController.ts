import { handler, noContent, routeParam } from '@visin/backend-core';
import { Request } from 'express';
import * as internal from '../services/internalService';
import {
  coversBodySchema,
  internalItemsQuerySchema,
  internalListQuerySchema,
  jsonFieldsQuerySchema,
  resolveDatasetBodySchema
} from '../validation/datasetSchemas';

const idOf = (req: Request): string => routeParam(req);

export const listDatasets = handler({ query: internalListQuerySchema }, async ({ query }) =>
  internal.listFor(query.userId, query.min)
);

export const listIds = handler({ query: internalListQuerySchema }, async ({ query }) =>
  internal.idsFor(query.userId, query.min)
);

export const getPermission = handler({}, async ({ req }) => {
  const { userId } = req.query as { userId?: string };
  return { permission: await internal.permissionFor(idOf(req), userId) };
});

export const getDataset = handler({}, async ({ req }) => internal.getDatasetSummary(idOf(req)));

export const listItems = handler({ query: internalItemsQuerySchema }, async ({ query, req }) =>
  internal.listItemsAfter(idOf(req), query)
);

export const jsonFields = handler({ query: jsonFieldsQuerySchema }, async ({ query, req }) =>
  internal.jsonFields(idOf(req), query)
);

export const getManifest = handler({}, async ({ req }) => internal.getManifest(idOf(req)));

export const addHold = handler({}, async ({ req }) => {
  await internal.addHold(idOf(req), routeParam(req, 'service'), routeParam(req, 'ref'));
  return noContent();
});

export const removeHold = handler({}, async ({ req }) => {
  await internal.removeHold(idOf(req), routeParam(req, 'service'), routeParam(req, 'ref'));
  return noContent();
});

/** For group-service, before it deletes a group for good: the datasets the group still owns, trashed ones included. */
export const getOwnedByGroup = handler({}, async ({ req }) => internal.ownedByGroup(routeParam(req, 'groupId')));

export const resolveDataset = handler({ body: resolveDatasetBodySchema }, async ({ body }) =>
  internal.resolveDatasetReference(body)
);

export const datasetCovers = handler({ body: coversBodySchema }, async ({ body }) => internal.coversFor(body));
