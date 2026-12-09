import { reserveFileUpload } from '../services/uploadService';
import { resolvePath } from '../utils/paths';
import { signToken } from '../utils/hmac';
import { handler, requireEnv } from '@visin/backend-core';
import {
  generateUploadUrlBodySchema,
  generateDownloadUrlBodySchema,
  generateDownloadUrlsBodySchema
} from '../validation/fileSchemas';

// The address browsers are handed, so there is no production default: any
// fallback would send them to a host that is not this deployment.
const FILE_PUBLIC_URL = (): string =>
  (
    process.env.FILE_PUBLIC_URL ||
    (process.env.NODE_ENV === 'production' ? requireEnv('FILE_PUBLIC_URL') : 'http://localhost:5002')
  ).replace(/\/$/, '');

/**
 * POST /internal/upload-url
 * Body: { fileId, mimetype?, expiresInMinutes? }
 * Returns a signed PUT URL the browser can use to upload directly.
 */
export const generateUploadUrl = handler({ body: generateUploadUrlBodySchema }, async ({ body }) => {
  const { fileId, expiresInMinutes, mimetype, maxBytes } = body;

  const expiresMs = Date.now() + expiresInMinutes * 60 * 1000;
  const reservation = await reserveFileUpload(fileId, mimetype, expiresMs, maxBytes);
  const token = signToken('upload', fileId, expiresMs, reservation);
  const uploadUrl = `${FILE_PUBLIC_URL()}/files/upload/${fileId}?token=${token}&expires=${expiresMs}&reservation=${reservation}`;

  return {
    uploadUrl,
    fileId,
    expiresMs,
    expiresInMinutes
  };
});

/**
 * POST /internal/download-url
 * Body: { fileId, expiresInMinutes? }
 * Returns a signed GET URL the browser can use to download/display directly.
 */
const signedDownloadUrl = (fileId: string, expiresMs: number): string => {
  resolvePath(fileId);
  const token = signToken('download', fileId, expiresMs);
  return `${FILE_PUBLIC_URL()}/files/download/${fileId}?token=${token}&expires=${expiresMs}`;
};

export const generateDownloadUrl = handler({ body: generateDownloadUrlBodySchema }, ({ body }) => {
  const { fileId, expiresInMinutes } = body;

  const expiresMs = Date.now() + expiresInMinutes * 60 * 1000;
  const downloadUrl = signedDownloadUrl(fileId, expiresMs);

  return {
    downloadUrl,
    fileId,
    expiresMs,
    expiresInMinutes
  };
});

/**
 * POST /internal/download-urls
 * Body: { fileIds, expiresInMinutes? }
 * Signed GET URLs for many files at once, keyed by fileId — a page of
 * thumbnails is dozens of files, and one round trip each was most of its latency.
 */
export const generateDownloadUrls = handler({ body: generateDownloadUrlsBodySchema }, ({ body }) => {
  const { fileIds, expiresInMinutes } = body;

  const expiresMs = Date.now() + expiresInMinutes * 60 * 1000;
  const urls = Object.fromEntries(fileIds.map((fileId) => [fileId, signedDownloadUrl(fileId, expiresMs)]));

  return { urls, expiresMs, expiresInMinutes };
});
