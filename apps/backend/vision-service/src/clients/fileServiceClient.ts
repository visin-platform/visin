/**
 * File Service Client
 * All file storage goes through the local file-service API (disk-backed).
 */
import { logger, createFileServiceClient, errorMessage } from '@visin/backend-core';

export interface SignedUrlData {
  signedUrl: string;
  expiresAt: string;
  expiresInMinutes: number;
}

const client = createFileServiceClient();

/**
 * file-service's calls under backend-core's names. `deleteFiles` throws on failure, so a purge that could not
 * remove the files keeps the records that name them and tries again next time.
 */
export const { getUploadUrl, getMetadata, streamFile, putFile, deleteFiles } = client;

/** A signed address to show one file from, or null: a page still renders when file-service does not answer. */
export const getSignedUrl = async (fileId: string, expiresInMinutes: number = 60): Promise<SignedUrlData | null> => {
  try {
    const { urls, expiresMs } = await client.getDownloadUrls([fileId], expiresInMinutes);
    const signedUrl = urls[fileId];
    if (!signedUrl) throw new Error('file-service gave no download address');
    return { signedUrl, expiresAt: new Date(expiresMs).toISOString(), expiresInMinutes };
  } catch (error) {
    logger.error('Failed to generate signed URL', { fileId, error: errorMessage(error) });
    return null;
  }
};

/**
 * Delete a file where failing must not fail the request. A file already gone counts as deleted; a failure is
 * logged and reported as `false`.
 */
export const tryDeleteFile = async (fileId: string): Promise<boolean> => {
  try {
    await client.deleteFile(fileId);
    logger.info('File deleted successfully', { fileId });
    return true;
  } catch (error) {
    logger.error('Failed to delete file', { fileId, error: errorMessage(error) });
    return false;
  }
};
