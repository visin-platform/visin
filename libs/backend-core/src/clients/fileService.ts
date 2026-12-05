import { Readable } from 'stream';
import { requireEnv } from '../config/env';
import { BadGatewayError, HttpError, NotFoundError } from '../errors/HttpError';
import { fetchWithTimeout, TRANSFER_FETCH_TIMEOUT_MS, type FetchWithTimeoutInit } from '../http/fetchWithTimeout';

/**
 * Where a service reaches file-service: `FILE_SERVICE_INTERNAL_URL` (the
 * container network) when set, else `FILE_SERVICE_URL`, else the host-side dev
 * port outside production. The two settings differ in production, where the
 * public address runs through a CDN that answered Range requests with the whole
 * file and would carry every multi-GB transfer out through the edge and back.
 * Links handed to browsers are built by file-service from its own public URL,
 * so they are unaffected.
 */
export const fileServiceUrl = (): string =>
  (
    process.env.FILE_SERVICE_INTERNAL_URL ||
    process.env.FILE_SERVICE_URL ||
    (process.env.NODE_ENV === 'production' ? requireEnv('FILE_SERVICE_URL') : 'http://localhost:5002')
  ).replace(/\/$/, '');

/** The credential file-service's `/internal/*` routes take. */
export const fileServiceAuthHeaders = (): Record<string, string> => ({
  'x-internal-api-key': requireEnv('FILE_SERVICE_API_KEY')
});

/** Most files one `delete-files` call takes. */
const DELETE_BATCH = 1000;

const jsonHeaders = (): Record<string, string> => ({ ...fileServiceAuthHeaders(), 'Content-Type': 'application/json' });

/**
 * One request to file-service. One that never gets an answer is file-service's failure (a 502; a stalled one is
 * already a 504), unless the caller's own `signal` ended it, which stays as it is.
 */
const request = async (path: string, init: FetchWithTimeoutInit): Promise<Response> => {
  const url = `${fileServiceUrl()}/internal/${path}`;
  try {
    return await fetchWithTimeout(url, { ...init, serviceName: 'file-service' });
  } catch (error) {
    if (error instanceof HttpError || init.signal?.aborted) throw error;
    throw new BadGatewayError('file-service could not be reached');
  }
};

export interface UploadUrlOptions {
  mimetype: string;
  /** The largest upload the signed address accepts. */
  maxBytes?: number;
  expiresInMinutes?: number;
}

export interface StreamOptions {
  /** An inclusive byte range. */
  range?: { start: number; end: number };
  /** Ends the read, the body included. */
  signal?: AbortSignal;
  /** Deadline for the response to start (default: the transfer deadline). */
  timeoutMs?: number;
}

export interface FileServiceClient {
  /** A signed address the browser PUTs one file to. */
  getUploadUrl(fileId: string, options: UploadUrlOptions): Promise<{ url: string; expiresMs: number }>;
  /**
   * A stored file's size in bytes and when it changed, or null when there is no such file (an upload that has not
   * finished included). Not `HEAD`, which is an existence probe with no `Content-Length`.
   */
  getMetadata(fileId: string): Promise<{ size: number; lastModified: string } | null>;
  /**
   * A stored file's bytes as a stream. The deadline covers getting the response, not reading it, since a large file
   * takes minutes to send; a read that then stalls ends the stream with an error or is caught by the caller. No such
   * file is a 404. A range file-service ignores is an error rather than a fallback: a caller that asked for ten bytes
   * must not be sent gigabytes.
   */
  streamFile(fileId: string, options?: StreamOptions): Promise<Readable>;
  /** Signed browser-direct GET URLs for many files in one call; each file is asked for once. */
  getDownloadUrls(fileIds: string[], expiresInMinutes?: number): Promise<{ urls: Record<string, string>; expiresMs: number }>;
  /** Server-to-server store of one file. */
  putFile(fileId: string, data: Buffer, mimetype?: string): Promise<void>;
  /** Server-to-server read of one whole file. */
  getFile(fileId: string): Promise<Buffer>;
  /** Removes one file; one that is already gone is not an error. */
  deleteFile(fileId: string): Promise<void>;
  /** Removes named files, in batches of file-service's limit; a failed batch throws. */
  deleteFiles(fileIds: string[]): Promise<void>;
  /** Removes every file under a prefix. */
  deleteFolder(prefix: string): Promise<void>;
}

/**
 * The file-service calls every service makes the same way. A refusal or an unreachable file-service is a
 * `BadGatewayError` (a stalled one a 504), never a bare `Error`, so it reaches the caller as an upstream failure
 * and not as a 500. Calls that move bytes get the transfer deadline.
 */
export function createFileServiceClient(): FileServiceClient {
  return {
    async getUploadUrl(fileId, { mimetype, maxBytes, expiresInMinutes = 15 }) {
      const response = await request('upload-url', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify({ fileId, expiresInMinutes, mimetype, maxBytes })
      });
      if (!response.ok) throw new BadGatewayError(`file-service upload-url failed (${response.status})`);
      const body = (await response.json()) as { data?: { uploadUrl?: string; expiresMs: number } };
      if (!body.data?.uploadUrl) throw new BadGatewayError('file-service gave no upload address');
      return { url: body.data.uploadUrl, expiresMs: body.data.expiresMs };
    },

    async getMetadata(fileId) {
      const response = await request(`meta/${fileId}`, { headers: fileServiceAuthHeaders() });
      if (response.status === 404) return null;
      if (!response.ok) throw new BadGatewayError(`file-service metadata failed for ${fileId} (${response.status})`);
      const body = (await response.json()) as { data?: { size?: unknown; lastModified?: string } };
      const size = body.data?.size;
      if (typeof size !== 'number') throw new BadGatewayError(`file-service returned no size for ${fileId}`);
      return { size, lastModified: String(body.data?.lastModified ?? '') };
    },

    async streamFile(fileId, { range, signal, timeoutMs = TRANSFER_FETCH_TIMEOUT_MS } = {}) {
      const response = await request(`files/${fileId}`, {
        headers: { ...fileServiceAuthHeaders(), ...(range ? { Range: `bytes=${range.start}-${range.end}` } : {}) },
        signal,
        timeoutMs,
        streamBody: true
      });
      if (response.status !== (range ? 206 : 200) || !response.body) {
        // Nothing will read what came instead, which for an ignored range is the whole file.
        await response.body?.cancel().catch(() => undefined);
        if (response.status === 404) throw new NotFoundError('File not found');
        throw new BadGatewayError(`file-service get failed for ${fileId} (${response.status})`);
      }
      return Readable.fromWeb(response.body as import('stream/web').ReadableStream);
    },

    async getDownloadUrls(fileIds, expiresInMinutes = 60) {
      const unique = [...new Set(fileIds)];
      if (unique.length === 0) return { urls: {}, expiresMs: Date.now() + expiresInMinutes * 60 * 1000 };
      const response = await request('download-urls', {
        method: 'POST',
        headers: jsonHeaders(),
        body: JSON.stringify({ fileIds: unique, expiresInMinutes })
      });
      if (!response.ok) throw new BadGatewayError(`file-service download-urls failed (${response.status})`);
      const body = (await response.json()) as { data: { urls: Record<string, string>; expiresMs: number } };
      return body.data;
    },

    async putFile(fileId, data, mimetype = 'application/octet-stream') {
      const response = await request(`files/${fileId}`, {
        method: 'PUT',
        headers: { ...fileServiceAuthHeaders(), 'Content-Type': mimetype },
        body: new Uint8Array(data),
        timeoutMs: TRANSFER_FETCH_TIMEOUT_MS
      });
      if (!response.ok) throw new BadGatewayError(`file-service put failed for ${fileId} (${response.status})`);
    },

    async getFile(fileId) {
      const response = await request(`files/${fileId}`, {
        headers: fileServiceAuthHeaders(),
        timeoutMs: TRANSFER_FETCH_TIMEOUT_MS
      });
      if (!response.ok) throw new BadGatewayError(`file-service get failed for ${fileId} (${response.status})`);
      return Buffer.from(await response.arrayBuffer());
    },

    async deleteFile(fileId) {
      const response = await request(`files/${fileId}`, { method: 'DELETE', headers: fileServiceAuthHeaders() });
      if (!response.ok && response.status !== 404) {
        throw new BadGatewayError(`file-service delete failed for ${fileId} (${response.status})`);
      }
    },

    async deleteFiles(fileIds) {
      for (let start = 0; start < fileIds.length; start += DELETE_BATCH) {
        const response = await request('delete-files', {
          method: 'POST',
          headers: jsonHeaders(),
          body: JSON.stringify({ fileIds: fileIds.slice(start, start + DELETE_BATCH) }),
          timeoutMs: TRANSFER_FETCH_TIMEOUT_MS
        });
        if (!response.ok) throw new BadGatewayError(`file-service delete-files failed (${response.status})`);
      }
    },

    async deleteFolder(prefix) {
      const response = await request('files/folder', {
        method: 'DELETE',
        headers: jsonHeaders(),
        body: JSON.stringify({ prefix }),
        // A folder can hold tens of thousands of files.
        timeoutMs: TRANSFER_FETCH_TIMEOUT_MS
      });
      if (!response.ok) throw new BadGatewayError(`file-service folder delete failed for ${prefix} (${response.status})`);
    }
  };
}
