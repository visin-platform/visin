import { BadGatewayError, createFileServiceClient } from '@visin/backend-core';

const client = createFileServiceClient();

/** file-service's calls under backend-core's names. */
export const { getUploadUrl, getDownloadUrls, streamFile, putFile, deleteFile, deleteFiles, deleteFolder } = client;

/** Stored size in bytes, or null when there is no such file. */
export const getFileSize = async (fileId: string): Promise<number | null> => {
  const metadata = await client.getMetadata(fileId);
  if (!metadata) return null;
  // An empty size would send the zip reader chasing offsets in an "empty" file.
  if (!(metadata.size > 0)) throw new BadGatewayError(`file-service returned no size for ${fileId}`);
  return metadata.size;
};
