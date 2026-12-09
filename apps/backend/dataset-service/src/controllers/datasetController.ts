import { Request, Response } from 'express';
import { createDatasetAccess } from '../services/accessService';
import * as groups from '../clients/groupServiceClient';
import * as datasets from '../services/datasetService';
import * as items from '../services/itemService';
import {
  created,
  handler,
  licenseChoices,
  respond,
  routeParam,
  sendSharePage,
  sendStoredFile
} from '@visin/backend-core';
import { listDatasetActivity } from '../services/activityService';
import { datasetSharePage, datasetSitemap } from '../services/shareService';
import {
  activityQuerySchema,
  archiveUploadBodySchema,
  createDatasetBodySchema,
  listDatasetsQuerySchema,
  listItemsQuerySchema,
  setCoverBodySchema,
  startImportBodySchema,
  transferDatasetBodySchema,
  updateDatasetBodySchema
} from '../validation/datasetSchemas';

// One access checker per request: its group lookups are memoized, and must not
// outlive the request that made them.
const accessFor = (req: Request, res: Response) => createDatasetAccess(req.user?.id, res.locals.pipelineDatasetOwner);
const idOf = (req: Request): string => routeParam(req);

export const listDatasets = handler({ query: listDatasetsQuerySchema }, async ({ query, req, res }) =>
  datasets.listDatasets(accessFor(req, res), query)
);

/** The page a link to a public dataset unfurls from, which sends people on to the app. */
export const getShare = async (req: Request, res: Response): Promise<void> => {
  sendSharePage(res, await datasetSharePage(idOf(req)));
};

/** What a person or a group has made in public, for a profile; the same for everyone who asks. */
export const getActivity = handler({ query: activityQuerySchema }, async ({ query }) => listDatasetActivity(query));

/** The licences a dataset can declare, for a form's picker. */
export const listLicenses = handler({}, () => licenseChoices());

/** The caller's groups — what a dataset can be shared with. */
export const listMyGroups = handler({}, async ({ req }) => {
  const userId = createDatasetAccess(req.user?.id).requireUser();
  const mine = await groups.getMyGroups(userId);
  return mine.map((group) => ({ id: group.groupId, name: group.name, role: group.role }));
});

export const createDataset = handler({ body: createDatasetBodySchema }, async ({ body, req, res }) =>
  created(await datasets.createDataset(accessFor(req, res), body))
);

export const getDataset = handler({}, async ({ req, res }) => datasets.getDataset(accessFor(req, res), idOf(req)));

export const updateDataset = handler({ body: updateDatasetBodySchema }, async ({ body, req, res }) =>
  datasets.updateDataset(accessFor(req, res), idOf(req), body)
);

/** Into the trash, where its owner can restore it for 30 days. */
export const trashDataset = handler({}, async ({ req, res }) => {
  await datasets.trashDataset(accessFor(req, res), idOf(req));
  return respond(undefined, { message: 'Dataset moved to the trash' });
});

export const listTrash = handler({}, async ({ req, res }) => datasets.listTrash(accessFor(req, res)));

export const restoreDataset = handler({}, async ({ req, res }) =>
  datasets.restoreDataset(accessFor(req, res), idOf(req))
);

export const deletePermanently = handler({}, async ({ req, res }) => {
  await datasets.deletePermanently(accessFor(req, res), idOf(req));
  return respond(undefined, { status: 202, message: 'Dataset deletion queued' });
});

export const transferDataset = handler({ body: transferDatasetBodySchema }, async ({ body, req, res }) =>
  datasets.transferDataset(accessFor(req, res), idOf(req), body.owner)
);

export const removeGroup = handler({}, async ({ req, res }) =>
  respond(await datasets.removeGroup(accessFor(req, res), idOf(req), routeParam(req, 'group')), { status: 202 })
);

export const resumeImport = handler({}, async ({ req, res }) =>
  respond(await datasets.resumeImport(accessFor(req, res), idOf(req)), { status: 202 })
);

export const setCover = handler({ body: setCoverBodySchema }, async ({ body, req, res }) =>
  datasets.setCover(accessFor(req, res), idOf(req), body.itemId)
);

export const createArchiveUpload = handler({ body: archiveUploadBodySchema }, async ({ body, req, res }) =>
  created(await datasets.createArchiveUpload(accessFor(req, res), idOf(req), body))
);

export const completeArchiveUpload = handler({}, async ({ req, res }) =>
  datasets.completeArchiveUpload(accessFor(req, res), idOf(req))
);

export const discardArchiveUpload = handler({}, async ({ req, res }) =>
  datasets.discardArchiveUpload(accessFor(req, res), idOf(req))
);

export const rescanArchive = handler({}, async ({ req, res }) =>
  datasets.rescanArchive(accessFor(req, res), idOf(req))
);

export const hubInfo = handler({}, async ({ req, res }) => datasets.getHubInfo(accessFor(req, res), idOf(req)));

export const downloadArchive = handler({}, async ({ req, res }) =>
  datasets.getArchiveDownload(accessFor(req, res), idOf(req))
);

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

export const startImport = handler({ body: startImportBodySchema }, async ({ body, req, res }) =>
  respond(await datasets.startImport(accessFor(req, res), idOf(req), body), { status: 202 })
);

export const cancelImport = handler({}, async ({ req, res }) => datasets.cancelImport(accessFor(req, res), idOf(req)));

export const listItems = handler({ query: listItemsQuerySchema }, async ({ query, req, res }) =>
  items.listItems(accessFor(req, res), idOf(req), query)
);

export const getItem = handler({}, async ({ req, res }) =>
  items.getItem(accessFor(req, res), idOf(req), routeParam(req, 'itemId'))
);

export const getSitemap = async (_req: Request, res: Response): Promise<void> => {
  res
    .status(200)
    .set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-store' })
    .send(await datasetSitemap());
};
