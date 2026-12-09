import express, { Router } from 'express';
import { requireApiKey, requireSignedToken } from '../middleware/auth';
import { generateUploadUrl, generateDownloadUrl, generateDownloadUrls } from '../controllers/signedUrlController';
import { uploadPublic, downloadPublic } from '../controllers/publicController';
import {
  internalUpload,
  internalDownload,
  internalExists,
  internalMetadata,
  internalDelete,
  internalDeleteFiles,
  internalDeleteFolder,
  internalList
} from '../controllers/internalController';

const router = Router();

// ─── Internal: signed URL generation (called by album-service) ────────────────
// Requires API key header: X-Internal-Api-Key
router.post('/internal/upload-url', requireApiKey, express.json(), generateUploadUrl);
router.post('/internal/download-url', requireApiKey, express.json(), generateDownloadUrl);
router.post('/internal/download-urls', requireApiKey, express.json({ limit: '1mb' }), generateDownloadUrls);

// ─── Internal: server-to-server file operations ───────────────────────────────
// must be before /:fileId — otherwise the wildcard route below would shadow it
router.put('/internal/files/folder', requireApiKey, express.json(), internalDeleteFolder);
router.delete('/internal/files/folder', requireApiKey, express.json(), internalDeleteFolder);
router.post('/internal/delete-files', requireApiKey, express.json(), internalDeleteFiles);
router.get('/internal/files', requireApiKey, internalList);
router.put('/internal/files/*fileId', requireApiKey, internalUpload);
router.get('/internal/meta/*fileId', requireApiKey, internalMetadata);
router.head('/internal/files/*fileId', requireApiKey, internalExists);
router.get('/internal/files/*fileId', requireApiKey, internalDownload);
router.delete('/internal/files/*fileId', requireApiKey, internalDelete);

// ─── Public: browser-direct signed upload / download ─────────────────────────
router.put('/files/upload/*fileId', requireSignedToken('upload'), uploadPublic);
router.get('/files/download/*fileId', requireSignedToken('download'), downloadPublic);

export default router;
