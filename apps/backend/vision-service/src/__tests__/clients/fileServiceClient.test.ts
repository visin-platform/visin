import { vi } from 'vitest';
vi.mock('@visin/backend-core', async () => {
  const module = await (async () => ({
    ...(await vi.importActual<typeof import('@visin/backend-core')>('@visin/backend-core')),
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  }))();
  return Object.assign({ default: module }, module);
});

import {
  getSignedUrl,
  getUploadUrl,
  tryDeleteFile,
  deleteFiles,
  getMetadata,
  streamFile,
  putFile
} from '../../clients/fileServiceClient';
import { BadGatewayError, GatewayTimeoutError, NotFoundError } from '@visin/backend-core';

const mockFetch = vi.fn();
global.fetch = mockFetch as unknown as typeof fetch;

const okJson = (payload: unknown) => ({ ok: true, status: 200, json: async () => payload });

beforeEach(() => {
  vi.clearAllMocks();
  process.env.FILE_SERVICE_URL = 'http://files:5002/';
  process.env.FILE_SERVICE_API_KEY = 'key';
});

afterAll(() => {
  delete process.env.FILE_SERVICE_URL;
  delete process.env.FILE_SERVICE_API_KEY;
});

describe('getSignedUrl', () => {
  const signed = (urls: Record<string, string>) => okJson({ data: { urls, expiresMs: 1735689600000 } });

  it('returns signed URL data on success', async () => {
    mockFetch.mockResolvedValue(signed({ f1: 'http://dl' }));

    const result = await getSignedUrl('f1', 30);

    expect(result).toEqual({
      signedUrl: 'http://dl',
      expiresAt: new Date(1735689600000).toISOString(),
      expiresInMinutes: 30
    });
  });

  it('returns null instead of throwing on failure', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });
    await expect(getSignedUrl('f1')).resolves.toBeNull();

    mockFetch.mockResolvedValue(signed({}));
    await expect(getSignedUrl('f1')).resolves.toBeNull();

    mockFetch.mockRejectedValue(new Error('down'));
    await expect(getSignedUrl('f1')).resolves.toBeNull();
  });
});

describe('getUploadUrl', () => {
  const upload = () => getUploadUrl('f1', { mimetype: 'image/png' });

  it('returns the upload URL', async () => {
    mockFetch.mockResolvedValue(okJson({ success: true, data: { uploadUrl: 'http://up' } }));

    await expect(upload()).resolves.toMatchObject({ url: 'http://up' });
  });

  it('reports a non-ok, malformed or unreachable file-service as a 502, not a 500', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });
    await expect(upload()).rejects.toMatchObject({
      statusCode: 502,
      message: expect.stringContaining('upload-url failed (500)')
    });

    mockFetch.mockResolvedValue(okJson({ success: true }));
    await expect(upload()).rejects.toMatchObject({ statusCode: 502 });

    mockFetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(upload()).rejects.toMatchObject({ statusCode: 502 });
  });

  it('keeps a timeout a 504', async () => {
    mockFetch.mockRejectedValue(new GatewayTimeoutError('file-service timed out'));
    await expect(upload()).rejects.toMatchObject({ statusCode: 504 });
  });
});

describe('deleteFiles', () => {
  it("sends file-service's limit per call, and nothing for no files", async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 200 });
    const ids = Array.from({ length: 1001 }, (_, i) => `f${i}`);

    await deleteFiles(ids);
    await deleteFiles([]);

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch.mock.calls[0][0]).toBe('http://files:5002/internal/delete-files');
    expect(JSON.parse(mockFetch.mock.calls[0][1].body).fileIds).toHaveLength(1000);
    expect(JSON.parse(mockFetch.mock.calls[1][1].body).fileIds).toEqual(['f1000']);
  });

  it('throws when file-service refuses, so the records that name the files stay', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });
    await expect(deleteFiles(['f1'])).rejects.toMatchObject({ statusCode: 502 });
  });
});

describe('tryDeleteFile', () => {
  it('treats 404 as success', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 404 });
    await expect(tryDeleteFile('f1')).resolves.toBe(true);

    mockFetch.mockResolvedValue({ ok: true, status: 200 });
    await expect(tryDeleteFile('f1')).resolves.toBe(true);
  });

  it('returns false on real failures', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 });
    await expect(tryDeleteFile('f1')).resolves.toBe(false);

    mockFetch.mockRejectedValue(new Error('down'));
    await expect(tryDeleteFile('f1')).resolves.toBe(false);
  });
});

describe('getMetadata', () => {
  it('gives the size and when it changed', async () => {
    mockFetch.mockResolvedValue(okJson({ data: { size: 5, lastModified: 'yesterday' } }));

    await expect(getMetadata('f1')).resolves.toEqual({ size: 5, lastModified: 'yesterday' });
  });

  it('gives null for a missing file and 502 for any other failure', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 404 });
    await expect(getMetadata('f1')).resolves.toBeNull();

    mockFetch.mockResolvedValue({ ok: false, status: 500 });
    await expect(getMetadata('f1')).rejects.toMatchObject({ statusCode: 502 });

    mockFetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(getMetadata('f1')).rejects.toMatchObject({ statusCode: 502 });
  });
});

describe('streamFile', () => {
  const body = (text: string) =>
    new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(text));
        controller.close();
      }
    });
  const read = async (stream: AsyncIterable<Buffer>) => {
    const parts: Buffer[] = [];
    for await (const part of stream) parts.push(Buffer.from(part));
    return Buffer.concat(parts).toString();
  };

  it('streams the whole file, authenticated, from file-service', async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 200, body: body('weights') });

    expect(await read(await streamFile('models/t/a.pth'))).toBe('weights');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('http://files:5002/internal/files/models/t/a.pth');
    expect(init.headers).toMatchObject({ 'x-internal-api-key': 'key' });
    expect(init.headers).not.toHaveProperty('Range');
  });

  it('asks for an inclusive byte range and takes only a 206 for it', async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 206, body: body('eig') });

    expect(await read(await streamFile('f', { range: { start: 2, end: 4 } }))).toBe('eig');
    expect(mockFetch.mock.calls[0][1].headers.Range).toBe('bytes=2-4');

    // A server that ignores Range would send the file whole: not what was asked for.
    mockFetch.mockResolvedValue({ ok: true, status: 200, body: body('weights') });
    await expect(streamFile('f', { range: { start: 2, end: 4 } })).rejects.toBeInstanceOf(BadGatewayError);
  });

  it('names a missing file, a storage refusal and a failed request as what they are', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 404 });
    await expect(streamFile('f')).rejects.toBeInstanceOf(NotFoundError);

    mockFetch.mockResolvedValue({ ok: false, status: 500 });
    await expect(streamFile('f')).rejects.toMatchObject({
      statusCode: 502,
      message: expect.stringContaining('500')
    });

    mockFetch.mockResolvedValue({ ok: true, status: 200, body: null });
    await expect(streamFile('f')).rejects.toBeInstanceOf(BadGatewayError);

    mockFetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(streamFile('f')).rejects.toMatchObject({
      statusCode: 502,
      message: 'file-service could not be reached'
    });
  });
});

describe('putFile', () => {
  it('stores bytes under a file id with the service’s credential, as the type given', async () => {
    mockFetch.mockResolvedValue({ ok: true, status: 200 });
    await putFile('papers/p1/a.pdf', Buffer.from('%PDF-1.4'), 'application/pdf');

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('http://files:5002/internal/files/papers/p1/a.pdf');
    expect(init.method).toBe('PUT');
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/pdf' });
    expect(Buffer.from(init.body).toString()).toBe('%PDF-1.4');
  });

  it('names a refusal and a failed request, rather than letting a half-stored file pass', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 413 });
    await expect(putFile('f', Buffer.from('x'), 'application/pdf')).rejects.toMatchObject({
      statusCode: 502,
      message: expect.stringContaining('413')
    });

    mockFetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(putFile('f', Buffer.from('x'), 'application/pdf')).rejects.toMatchObject({
      statusCode: 502,
      message: 'file-service could not be reached'
    });

    mockFetch.mockRejectedValue(new GatewayTimeoutError('file-service timed out'));
    await expect(putFile('f', Buffer.from('x'), 'application/pdf')).rejects.toMatchObject({ statusCode: 504 });
  });
});
