import { buffer } from 'stream/consumers';
import { fromRandomAccessReaderPromise, getFileNameLowLevel, RandomAccessReader } from 'yauzl';
import * as files from '../clients/fileServiceClient';
import type { ZipIndexEntry } from './contents';

/** What one range request asks for at least: the directory is read in pieces of tens of bytes. */
const BLOCK_BYTES = 1024 * 1024;

/** A stored file as yauzl reads it, through byte ranges, keeping the last block it fetched. */
class StoredFileReader extends RandomAccessReader {
  private start = 0;
  private block: Buffer = Buffer.alloc(0);

  constructor(
    private readonly fileId: string,
    private readonly size: number
  ) {
    super();
  }

  override read(
    target: Buffer,
    offset: number,
    length: number,
    position: number,
    callback: (err: Error | null) => void
  ): void {
    this.slice(position, length).then((bytes) => {
      if (bytes.length < length) return callback(new Error('unexpected EOF'));
      bytes.copy(target, offset);
      callback(null);
    }, callback);
  }

  private async slice(position: number, length: number): Promise<Buffer> {
    if (position < this.start || position + length > this.start + this.block.length) {
      const end = Math.min(this.size, position + Math.max(length, BLOCK_BYTES)) - 1;
      this.block = await buffer(await files.streamFile(this.fileId, { range: { start: position, end } }));
      this.start = position;
    }
    return this.block.subarray(position - this.start, position - this.start + length);
  }
}

/**
 * Entry names and sizes of a stored zip, read from its central directory — the
 * index at the tail of the archive — through byte-range requests. Nothing is
 * decompressed and the archive is never downloaded whole, so a multi-GB zip
 * answers in the time it takes to fetch its index. Names are decoded as the
 * import decodes them (`readZipEntries`), so a listed path is the path imported.
 */
export const readZipIndex = async (fileId: string, size: number): Promise<ZipIndexEntry[]> => {
  const archive = await fromRandomAccessReaderPromise(new StoredFileReader(fileId, size), size, {
    decodeStrings: false
  });
  const entries: ZipIndexEntry[] = [];
  for await (const entry of archive.eachEntry()) {
    const path = getFileNameLowLevel(entry.generalPurposeBitFlag, entry.fileNameRaw, entry.extraFields, true);
    if (!path.endsWith('/')) entries.push({ path, size: entry.uncompressedSize });
  }
  return entries;
};
