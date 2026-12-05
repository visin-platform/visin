import { type Readable } from 'stream';
import { BadGatewayError, createFileServiceClient } from '@visin/backend-core';

const client = createFileServiceClient();

export const { getDownloadUrls, putFile, deleteFile, deleteFiles, deleteFolder } = client;

/**
 * Signed browser-direct PUT URL for a dataset zip. Long-lived because a
 * multi-GB archive goes up in chunks over a slow link, and every chunk
 * re-presents the same signature.
 */
export const getUploadUrl = (
  fileId: string,
  maxBytes: number,
  expiresInMinutes = 240,
  mimetype = 'application/zip'
): Promise<{ url: string; expiresMs: number }> => client.getUploadUrl(fileId, { mimetype, maxBytes, expiresInMinutes });

/**
 * Server-to-server streaming read (import reads the uploaded zip over many minutes; a read that then stalls is caught
 * by the import's heartbeat going stale).
 */
export const getFileStream = (fileId: string): Promise<Readable> => client.streamFile(fileId);

/** Byte-range read, for walking a zip's central directory without pulling the whole archive. */
export const getFileRange = (fileId: string, start: number, end: number): Promise<Readable> =>
  client.streamFile(fileId, { range: { start, end } });

/** Stored size in bytes, or null when there is no such file. */
export const getFileSize = async (fileId: string): Promise<number | null> => {
  const metadata = await client.getMetadata(fileId);
  if (!metadata) return null;
  // An empty size would send the zip reader chasing offsets in an "empty" file.
  if (!(metadata.size > 0)) throw new BadGatewayError(`file-service returned no size for ${fileId}`);
  return metadata.size;
};
