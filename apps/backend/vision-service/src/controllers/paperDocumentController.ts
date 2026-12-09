import type { Request, Response } from 'express';
import { BadRequestError, created, handler, NotFoundError, respond, routeParam } from '@visin/backend-core';
import { requireUserCredential, tokenProjectId } from '../middleware/projectTokenContext';
import {
  documentView,
  indexPaper,
  openPaperPdf,
  readPaperPages,
  removeUploadedPdf,
  requestIndex,
  searchPaperText,
  uploadPaperPdf
} from '../services/paperDocumentService';
import { getPaper, listReadablePapers, readablePaper } from '../services/paperService';
import { paperListQuerySchema, paperPagesQuerySchema, paperSearchQuerySchema } from '../validation/paperSchemas';

/** Where the paper's PDF stands: being read, ready to show and search, or why it could not be read. */
export const getPaperDocument = handler({}, async ({ req }) => {
  const paper = await readablePaper(routeParam(req), req.user?.id);
  const state = await documentView(paper);
  // A paper whose owner gave an address but was never read (made before this existed) is read the first time it is opened.
  if (state.status === 'pending') requestIndex(paper);
  return state;
});

/** The cached PDF, for the page to show in place. Only for someone who may read the paper. */
export const streamPaperPdf = async (req: Request, res: Response): Promise<void> => {
  const paper = await readablePaper(routeParam(req), req.user?.id);
  const { stream, size } = await openPaperPdf(paper);
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'inline; filename="paper.pdf"',
    // A draft is not for a shared cache.
    'Cache-Control': 'private, max-age=300',
    ...(size ? { 'Content-Length': String(size) } : {})
  });
  stream.on('error', () => res.destroy());
  stream.pipe(res);
};

/** The owner asks for the PDF to be read again (a corrected address, a replaced file at the same address). */
export const refreshPaperDocument = handler({}, async ({ req }) => {
  const paper = await readablePaper(routeParam(req), req.user!.id, 'manage');
  void indexPaper(paper, { force: true }).catch(() => undefined);
  return respond({ status: 'pending', viewable: false }, { status: 202 });
});

/** The owner's own PDF file, as the request body, in place of an address to read it from. */
export const uploadPdf = handler({}, async ({ req }) => {
  requireUserCredential();
  const paper = await readablePaper(routeParam(req), req.user!.id, 'manage');
  // oxlint-disable-next-line visin/no-unchecked-body -- the raw PDF, checked here
  if (!Buffer.isBuffer(req.body) || req.body.length === 0)
    throw new BadRequestError('Send the PDF file as the request body');
  // oxlint-disable-next-line visin/no-unchecked-body -- the Buffer checked above
  return created(await uploadPaperPdf(paper, req.body));
});

/** Takes the uploaded file away; the paper goes back to its PDF address, if it has one. */
export const deleteUploadedPdf = handler({}, async ({ req }) => {
  requireUserCredential();
  await removeUploadedPdf(await readablePaper(routeParam(req), req.user!.id, 'manage'));
  return respond(undefined, { message: 'Uploaded PDF removed' });
});

/**
 * What an assistant needs to talk about a paper: who wrote it, the results it cites on Visin (as the page shows them),
 * and whether its text can be searched. A key limited to one project reads no paper: papers are not part of a project.
 */
export const getPaperForAssistant = handler({}, async ({ req }) => {
  if (tokenProjectId()) throw new NotFoundError('Paper not found');
  const id = routeParam(req);
  const [paper, view] = await Promise.all([readablePaper(id, req.user?.id), getPaper(id, req.user?.id)]);
  return { paper: view, document: await documentView(paper) };
});

export const searchPaper = handler({ query: paperSearchQuerySchema }, async ({ query, req }) => {
  if (tokenProjectId()) throw new NotFoundError('Paper not found');
  const paper = await readablePaper(routeParam(req), req.user?.id);
  return { query: query.q, ...(await searchPaperText(paper, query.q, query.limit)) };
});

export const readPaper = handler({ query: paperPagesQuerySchema }, async ({ query, req }) => {
  if (tokenProjectId()) throw new NotFoundError('Paper not found');
  const paper = await readablePaper(routeParam(req), req.user?.id);
  return readPaperPages(paper, query.from, query.to ?? query.from);
});

/** The papers the person can read, found by words: how an assistant finds a paper it was not handed. */
export const listPapersForAssistant = handler({ query: paperListQuerySchema }, async ({ query, req }) => {
  // Papers are not part of a project, so a key limited to one project finds none.
  if (tokenProjectId()) return { papers: [] };
  return { papers: await listReadablePapers(req.user?.id, query) };
});
