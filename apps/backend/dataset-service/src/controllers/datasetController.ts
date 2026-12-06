import { Request, Response } from 'express';
import { createDatasetAccess } from '../services/accessService';
import * as groups from '../clients/groupServiceClient';
import * as datasets from '../services/datasetService';
import * as items from '../services/itemService';
import { licenseChoices, sendSharePage, sendStoredFile, routeParam, ok } from '@visin/backend-core';
import { listDatasetActivity } from '../services/activityService';
import { datasetSharePage, datasetSitemap } from '../services/shareService';
import type {
  ActivityQuery,
  ArchiveUploadBody,
  CreateDatasetBody,
  ListDatasetsQuery,
  ListItemsQuery,
  SetCoverBody,
  StartImportBody,
  TransferDatasetBody,
  UpdateDatasetBody
} from '../validation/datasetSchemas';

// One access checker per request: its group lookups are memoized, and must not
// outlive the request that made them.
const accessFor = (req: Request, res: Response) => createDatasetAccess(req.user?.id, res.locals.pipelineDatasetOwner);
const idOf = (req: Request): string => routeParam(req);

export const listDatasets = async (req: Request, res: Response): Promise<void> => {
  const data = await datasets.listDatasets(accessFor(req, res), req.query as unknown as ListDatasetsQuery);
  ok(res, data);
};

/** The page a link to a public dataset unfurls from, which sends people on to the app. */
export const getShare = async (req: Request, res: Response): Promise<void> => {
  sendSharePage(res, await datasetSharePage(idOf(req)));
};

/** What a person or a group has made in public, for a profile; the same for everyone who asks. */
export const getActivity = async (req: Request, res: Response): Promise<void> => {
  ok(res, await listDatasetActivity(req.query as unknown as ActivityQuery));
};

/** The licences a dataset can declare, for a form's picker. */
export const listLicenses = async (_req: Request, res: Response): Promise<void> => {
  ok(res, licenseChoices());
};

/** The caller's groups — what a dataset can be shared with. */
export const listMyGroups = async (req: Request, res: Response): Promise<void> => {
  const userId = createDatasetAccess(req.user?.id).requireUser();
  const mine = await groups.getMyGroups(userId);
  ok(res, mine.map((group) => ({ id: group.groupId, name: group.name, role: group.role })));
};

export const createDataset = async (req: Request, res: Response): Promise<void> => {
  const data = await datasets.createDataset(accessFor(req, res), req.body as CreateDatasetBody);
  ok(res, data, 201);
};

export const getDataset = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.getDataset(accessFor(req, res), idOf(req)));
};

export const updateDataset = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.updateDataset(accessFor(req, res), idOf(req), req.body as UpdateDatasetBody));
};

/** Into the trash, where its owner can restore it for 30 days. */
export const trashDataset = async (req: Request, res: Response): Promise<void> => {
  await datasets.trashDataset(accessFor(req, res), idOf(req));
  res.json({ success: true, message: 'Dataset moved to the trash' });
};

export const listTrash = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.listTrash(accessFor(req, res)));
};

export const restoreDataset = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.restoreDataset(accessFor(req, res), idOf(req)));
};

export const deletePermanently = async (req: Request, res: Response): Promise<void> => {
  await datasets.deletePermanently(accessFor(req, res), idOf(req));
  res.status(202).json({ success: true, message: 'Dataset deletion queued' });
};

export const transferDataset = async (req: Request, res: Response): Promise<void> => {
  const { owner } = req.body as TransferDatasetBody;
  ok(res, await datasets.transferDataset(accessFor(req, res), idOf(req), owner));
};

export const removeGroup = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.removeGroup(accessFor(req, res), idOf(req), routeParam(req, 'group')), 202);
};

export const resumeImport = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.resumeImport(accessFor(req, res), idOf(req)), 202);
};

export const setCover = async (req: Request, res: Response): Promise<void> => {
  const { itemId } = req.body as SetCoverBody;
  ok(res, await datasets.setCover(accessFor(req, res), idOf(req), itemId));
};

export const createArchiveUpload = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.createArchiveUpload(accessFor(req, res), idOf(req), req.body as ArchiveUploadBody), 201);
};

export const completeArchiveUpload = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.completeArchiveUpload(accessFor(req, res), idOf(req)));
};

export const discardArchiveUpload = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.discardArchiveUpload(accessFor(req, res), idOf(req)));
};

export const rescanArchive = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.rescanArchive(accessFor(req, res), idOf(req)));
};

export const hubInfo = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.getHubInfo(accessFor(req, res), idOf(req)));
};

export const downloadArchive = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.getArchiveDownload(accessFor(req, res), idOf(req)));
};

/**
 * The zip's bytes in the response, all of them or the range a resuming client asks for: a caller that takes one
 * response as the data (a dataspace connector's data plane) follows no signed link.
 */
export const streamArchive = async (req: Request, res: Response): Promise<void> => {
  const archive = await datasets.servableArchive(accessFor(req, res), idOf(req));
  await sendStoredFile(req, res, {
    filename: archive.filename,
    contentType: 'application/zip',
    size: archive.size,
    version: archive.uploadedAt,
    open: (range) => datasets.readArchive(archive, range),
    logContext: { datasetId: archive.datasetId }
  });
};

export const startImport = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.startImport(accessFor(req, res), idOf(req), req.body as StartImportBody), 202);
};

export const cancelImport = async (req: Request, res: Response): Promise<void> => {
  ok(res, await datasets.cancelImport(accessFor(req, res), idOf(req)));
};

export const listItems = async (req: Request, res: Response): Promise<void> => {
  const data = await items.listItems(accessFor(req, res), idOf(req), req.query as unknown as ListItemsQuery);
  ok(res, data);
};

export const getItem = async (req: Request, res: Response): Promise<void> => {
  ok(res, await items.getItem(accessFor(req, res), idOf(req), routeParam(req, 'itemId')));
};

export const getSitemap = async (_req: Request, res: Response): Promise<void> => {
  res
    .status(200)
    .set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' })
    .send(await datasetSitemap());
};
