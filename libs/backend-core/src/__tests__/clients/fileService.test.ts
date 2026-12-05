import { Readable } from 'stream';
import { createFileServiceClient, fileServiceAuthHeaders, fileServiceUrl } from '../../clients/fileService';
import { GatewayTimeoutError } from '../../errors/HttpError';

const saved = { ...process.env };

afterEach(() => {
  process.env = { ...saved };
});

describe('fileServiceUrl', () => {
  it('prefers the container-network address, and drops a trailing slash', () => {
    process.env.FILE_SERVICE_INTERNAL_URL = 'http://file-service:5002/';
    process.env.FILE_SERVICE_URL = 'https://files.example.test';
    expect(fileServiceUrl()).toBe('http://file-service:5002');
  });

  it('uses the public address when no internal one is set', () => {
    delete process.env.FILE_SERVICE_INTERNAL_URL;
    process.env.FILE_SERVICE_URL = 'https://files.example.test/';
    expect(fileServiceUrl()).toBe('https://files.example.test');
  });

  it('falls back to the host-side dev port outside production', () => {
    delete process.env.FILE_SERVICE_INTERNAL_URL;
    delete process.env.FILE_SERVICE_URL;
    process.env.NODE_ENV = 'development';
    expect(fileServiceUrl()).toBe('http://localhost:5002');
  });

  it('has no fallback in production', () => {
    delete process.env.FILE_SERVICE_INTERNAL_URL;
    delete process.env.FILE_SERVICE_URL;
    process.env.NODE_ENV = 'production';
    expect(() => fileServiceUrl()).toThrow('FILE_SERVICE_URL');
  });
});

describe('fileServiceAuthHeaders', () => {
  it('carries the API key, and refuses to go without one', () => {
    process.env.FILE_SERVICE_API_KEY = 'api-key';
    expect(fileServiceAuthHeaders()).toEqual({ 'x-internal-api-key': 'api-key' });
    delete process.env.FILE_SERVICE_API_KEY;
    expect(() => fileServiceAuthHeaders()).toThrow('FILE_SERVICE_API_KEY');
  });
});

describe('createFileServiceClient reads and upload addresses', () => {
  const client = createFileServiceClient();
  const fetchMock = vi.fn();
  const originalFetch = global.fetch;
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  const read = async (stream: Readable) => {
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks).toString();
  };

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
    process.env.FILE_SERVICE_INTERNAL_URL = 'http://files.test';
    process.env.FILE_SERVICE_API_KEY = 'api-key';
  });
  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('signs an upload address', async () => {
    fetchMock.mockResolvedValue(json({ data: { uploadUrl: 'http://up', expiresMs: 5 } }));
    expect(await client.getUploadUrl('a.zip', { mimetype: 'application/zip', maxBytes: 9 })).toEqual({ url: 'http://up', expiresMs: 5 });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ fileId: 'a.zip', expiresInMinutes: 15, mimetype: 'application/zip', maxBytes: 9 });
    fetchMock.mockResolvedValue(json({}, 500));
    await expect(client.getUploadUrl('a', { mimetype: 'x/y' })).rejects.toMatchObject({ statusCode: 502 });
    fetchMock.mockResolvedValue(json({}));
    await expect(client.getUploadUrl('a', { mimetype: 'x/y' })).rejects.toThrow('no upload address');
  });

  it('reads a size, and says when there is no such file', async () => {
    fetchMock.mockResolvedValueOnce(json({ data: { size: 0, lastModified: 'then' } }));
    expect(await client.getMetadata('a')).toEqual({ size: 0, lastModified: 'then' });
    fetchMock.mockResolvedValueOnce(json({ data: { size: 3 } }));
    expect(await client.getMetadata('a')).toEqual({ size: 3, lastModified: '' });
    fetchMock.mockResolvedValueOnce(json({}, 404));
    expect(await client.getMetadata('a')).toBeNull();
    fetchMock.mockResolvedValueOnce(json({}, 500));
    await expect(client.getMetadata('a')).rejects.toMatchObject({ statusCode: 502 });
    fetchMock.mockResolvedValueOnce(json({ data: {} }));
    await expect(client.getMetadata('a')).rejects.toThrow('no size');
  });

  it('streams a file or an inclusive range of it', async () => {
    fetchMock.mockResolvedValueOnce(new Response('whole'));
    expect(await read(await client.streamFile('a'))).toBe('whole');
    fetchMock.mockResolvedValueOnce(new Response('part', { status: 206 }));
    expect(await read(await client.streamFile('a', { range: { start: 2, end: 5 } }))).toBe('part');
    expect(new Headers(fetchMock.mock.calls[1][1].headers).get('range')).toBe('bytes=2-5');
  });

  it('names a missing file, a refusal and an ignored range', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));
    await expect(client.streamFile('a')).rejects.toMatchObject({ statusCode: 404 });
    fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }));
    await expect(client.streamFile('a')).rejects.toMatchObject({ statusCode: 502 });
    fetchMock.mockResolvedValueOnce(new Response('everything'));
    await expect(client.streamFile('a', { range: { start: 0, end: 1 } })).rejects.toMatchObject({ statusCode: 502 });
    fetchMock.mockResolvedValueOnce(new Response(null));
    await expect(client.streamFile('a')).rejects.toMatchObject({ statusCode: 502 });
  });

  it("calls an unanswered request file-service's failure, but leaves a caller's cancel and a timeout as they are", async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    await expect(client.deleteFile('a')).rejects.toMatchObject({ statusCode: 502 });
    await expect(client.getMetadata('a')).rejects.toMatchObject({ statusCode: 502 });

    const cancelled = new AbortController();
    cancelled.abort(new Error('stopped'));
    fetchMock.mockRejectedValue(new Error('stopped'));
    await expect(client.streamFile('a', { signal: cancelled.signal })).rejects.toThrow('stopped');

    fetchMock.mockRejectedValue(new GatewayTimeoutError('slow'));
    await expect(client.putFile('a', Buffer.from('x'))).rejects.toMatchObject({ statusCode: 504 });
  });
});
