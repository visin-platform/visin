import { createFileServiceClient } from '@visin/backend-core';

/** file-service's calls under backend-core's names; label masks are the first bytes this service writes. */
export const { getDownloadUrls, putFile, getFile, deleteFile, deleteFolder } = createFileServiceClient();

/** Where one job's mask files live, so deleting the job is a single folder delete. */
export const jobFolder = (jobId: string): string => `label/${jobId}/`;
