import express from 'express';
import {
  answerAuthorship,
  createPaper,
  deletePaper,
  getAuthorshipRequests,
  getMyPapers,
  getPaper,
  restorePaper,
  updatePaper
} from '../controllers/paperController';
import {
  deleteUploadedPdf,
  getPaperDocument,
  refreshPaperDocument,
  streamPaperPdf,
  uploadPdf
} from '../controllers/paperDocumentController';
import { MAX_UPLOAD_BYTES } from '../services/paperDocumentService';
import { authenticateToken, optionalAuth } from '@visin/backend-core';

const router = express.Router();

/** The PDF as the raw request body, up to the upload limit (a larger one is a 413); any other content type is left unread. */
const pdfBody = express.raw({ type: 'application/pdf', limit: MAX_UPLOAD_BYTES });

// A paper is read like a project: anyone may open a public one, and its owner their drafts. Everything that writes, and
// the caller's own lists, need a signed-in person: no API key reaches here (see `API_ROUTE_GROUPS`).
router.get('/', authenticateToken, getMyPapers);
// Before /:id, which would take these for ids.
router.get('/authorship-requests', authenticateToken, getAuthorshipRequests);
router.get('/:id', optionalAuth, getPaper);
router.get('/:id/document', optionalAuth, getPaperDocument);
router.get('/:id/pdf', optionalAuth, streamPaperPdf);
router.put('/:id/pdf', authenticateToken, pdfBody, uploadPdf);
router.delete('/:id/pdf', authenticateToken, deleteUploadedPdf);
router.post('/:id/document/refresh', authenticateToken, refreshPaperDocument);
router.post('/', authenticateToken, createPaper);
router.put('/:id', authenticateToken, updatePaper);
router.delete('/:id', authenticateToken, deletePaper);
router.post('/:id/restore', authenticateToken, restorePaper);
router.put('/:id/authorship', authenticateToken, answerAuthorship);

export default router;
