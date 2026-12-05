/**
 * File Service Client
 * All file storage goes through the local file-service API (disk-backed).
 */
import { type Readable } from 'stream';
import {
  logger,
  fetchWithTimeout,
  createFileServiceClient,
  fileServiceUrl,
  fileServiceAuthHeaders,
  NotFoundError
} from '@visin/backend-core';

export interface SignedUrlData {
  signedUrl: string;
  expiresAt: string;
  expiresInMinutes: number;
}

interface DownloadUrlResponse {
  success: boolean;
  data?: { downloadUrl: string; expiresMs: number };
}

/**
 * Get signed download URL from file-service
 */
export const getSignedUrl = async (
  fileId: string,
  expiresInMinutes: number = 60
): Promise<SignedUrlData | null> => {
  try {
    const response = await fetchWithTimeout(`${fileServiceUrl()}/internal/download-url`, {
      method: 'POST',
      headers: {
        ...fileServiceAuthHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fileId, expiresInMinutes }),
      serviceName: 'file-service'
    });

    if (!response.ok) {
      throw new Error(`Failed to generate signed URL with status ${response.status}`);
    }

    const data = await response.json() as DownloadUrlResponse;

    if (!data.success || !data.data) {
      throw new Error('Invalid response from file-service');
    }

    return {
      signedUrl: data.data.downloadUrl,
      expiresAt: new Date(data.data.expiresMs).toISOString(),
      expiresInMinutes
    };
  } catch (error) {
    logger.error('Failed to generate signed URL', { fileId, error: (error as Error).message });
    // Don't throw error, return null instead to prevent service crash
    return null;
  }
};

const client = createFileServiceClient();

/** A signed address for a browser to upload one file to. */
export const getUploadSignedUrl = async (
  fileId: string,
  mimetype: string,
  expiresInMinutes: number = 15,
  maxBytes?: number
): Promise<string> => {
  const { url } = await client.getUploadUrl(fileId, { mimetype, expiresInMinutes, maxBytes });
  logger.info('Generated upload URL', { fileId, expiresIn: expiresInMinutes, mimetype });
  return url;
};

/**
 * Delete file from file-service. A file already gone counts as deleted; a failure is logged and reported
 * as `false`, never thrown.
 */
export const deleteFile = async (fileId: string): Promise<boolean> => {
  try {
    await client.deleteFile(fileId);
    logger.info('File deleted successfully', { fileId });
    return true;
  } catch (error) {
    logger.error('Failed to delete file', { fileId, error: (error as Error).message });
    return false;
  }
};

/**
 * Delete stored files for good, in batches of file-service's limit. Throws on
 * failure, so a purge that could not remove the files keeps the records that
 * name them and tries again next time. A file already gone counts as deleted.
 */
export const { deleteFiles } = client;

/** A stored file's size and when it changed; no such file is a 404. */
export const getFileMetadata = async (fileId: string): Promise<{ size: number; lastModified: string }> => {
  const metadata = await client.getMetadata(fileId);
  if (!metadata) throw new NotFoundError('File not found');
  return metadata;
};

/** A stored file's bytes as a stream, all of them or an inclusive byte range. */
export const getFileStream = (fileId: string, range?: { start: number; end: number }): Promise<Readable> =>
  client.streamFile(fileId, { range });

/** Stores bytes at a file id, server to server. For what this service made itself, such as a paper's cached PDF. */
export const { putFile } = client;
