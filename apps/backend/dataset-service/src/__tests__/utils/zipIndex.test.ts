import { Readable } from 'stream';
import { zipBuffer } from '@visin/backend-core';
import * as files from '../../clients/fileServiceClient';
import { readZipIndex } from '../../utils/zipIndex';

vi.mock('../../clients/fileServiceClient', () => ({ getFileRange: vi.fn() }));

const serve = (stored: Buffer): void => {
  vi.mocked(files.getFileRange).mockReset().mockImplementation(async (_fileId, start, end) => Readable.from([stored.subarray(start, end + 1)]));
};

describe('readZipIndex', () => {
  it('lists the files of an index larger than one block in a few range requests, leaving folders out', async () => {
    const names = Array.from({ length: 12_000 }, (_, i) => `camera/${'x'.repeat(100)}-${i}.txt`);
    const zip = zipBuffer([{ name: 'camera/', data: '' }, ...names.map((name) => ({ name, data: 'ab' }))]);
    serve(zip);

    const entries = await readZipIndex('a.zip', zip.length);

    expect(entries).toHaveLength(names.length);
    expect(entries[0]).toEqual({ path: names[0], size: 2 });
    expect(entries.at(-1)).toEqual({ path: names.at(-1), size: 2 });
    // The tail, then the directory a block at a time: never a request per entry.
    expect(vi.mocked(files.getFileRange).mock.calls.length).toBeLessThanOrEqual(4);
  });

  it('refuses a range that came back short', async () => {
    const zip = zipBuffer([{ name: 'a.txt', data: 'hello' }]);
    serve(zip.subarray(0, zip.length - 5));

    await expect(readZipIndex('a.zip', zip.length)).rejects.toThrow('unexpected EOF');
  });
});
