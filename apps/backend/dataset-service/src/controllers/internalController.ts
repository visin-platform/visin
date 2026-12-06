import { routeParam, ok } from '@visin/backend-core';
import { Request, Response } from 'express';
import * as internal from '../services/internalService';
import type { InternalItemsQuery, InternalListQuery, JsonFieldsQuery } from '../validation/datasetSchemas';

const idOf = (req: Request): string => routeParam(req);

export const listDatasets = async (req: Request, res: Response): Promise<void> => {
  const { userId, min } = req.query as unknown as InternalListQuery;
  ok(res, await internal.listFor(userId, min));
};

export const listIds = async (req: Request, res: Response): Promise<void> => {
  const { userId, min } = req.query as unknown as InternalListQuery;
  ok(res, await internal.idsFor(userId, min));
};

export const getPermission = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.query as { userId?: string };
  ok(res, { permission: await internal.permissionFor(idOf(req), userId) });
};

export const getDataset = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.getDatasetSummary(idOf(req)));
};

export const listItems = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.listItemsAfter(idOf(req), req.query as unknown as InternalItemsQuery));
};

export const jsonFields = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.jsonFields(idOf(req), req.query as unknown as JsonFieldsQuery));
};

export const getManifest = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.getManifest(idOf(req)));
};

export const addHold = async (req: Request, res: Response): Promise<void> => {
  await internal.addHold(idOf(req), routeParam(req, 'service'), routeParam(req, 'ref'));
  res.status(204).end();
};

export const removeHold = async (req: Request, res: Response): Promise<void> => {
  await internal.removeHold(idOf(req), routeParam(req, 'service'), routeParam(req, 'ref'));
  res.status(204).end();
};

/** For group-service, before it deletes a group for good: the datasets the group still owns, trashed ones included. */
export const getOwnedByGroup = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.ownedByGroup(routeParam(req, 'groupId')));
};

export const resolveDataset = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.resolveDatasetReference(req.body));
};

export const datasetCovers = async (req: Request, res: Response): Promise<void> => {
  ok(res, await internal.coversFor(req.body));
};
