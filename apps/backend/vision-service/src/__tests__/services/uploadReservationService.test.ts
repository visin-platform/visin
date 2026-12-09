import { beforeEach, describe, expect, it, vi } from 'vitest';
import UploadReservation from '../../models/UploadReservation';
import { getMetadata } from '../../clients/fileServiceClient';
import { claimUpload } from '../../services/uploadReservationService';

vi.mock('../../models/UploadReservation', () => ({ default: { findOne: vi.fn(), findOneAndUpdate: vi.fn() } }));
vi.mock('../../clients/fileServiceClient', () => ({ getMetadata: vi.fn(), tryDeleteFile: vi.fn() }));

const reservation = {
  _id: 'r1',
  allocationId: 'a1',
  mimetype: 'image/png',
  maxBytes: 10,
  expiresAt: new Date(Date.now() + 3_600_000)
};
const held = (value: object) => vi.mocked(UploadReservation.findOne).mockResolvedValue(value as never);
const claim = (mimetype?: string) =>
  claimUpload('f1', 'visualization', 'p1', 'visualization', 'u1', undefined, undefined, mimetype);

describe('claiming an upload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getMetadata).mockResolvedValue({ size: 4 } as never);
  });

  it('refuses a reservation that expired before anything was attached to it', async () => {
    held({ ...reservation, expiresAt: new Date(Date.now() - 1) });
    await expect(claim()).rejects.toThrow('Upload reservation expired');
  });

  it('refuses an upload that another resource already holds', async () => {
    held({ ...reservation, resourceId: 'other', resourceKind: 'visualization' });
    await expect(claim()).rejects.toThrow('Upload is already attached to another resource');
  });

  it('refuses a file larger than was reserved', async () => {
    held(reservation);
    vi.mocked(getMetadata).mockResolvedValue({ size: 11 } as never);
    await expect(claim()).rejects.toThrow('Uploaded file size does not match');
  });

  it('refuses a media type other than the reserved one', async () => {
    held(reservation);
    await expect(claim('image/jpeg')).rejects.toThrow('Upload media type does not match its reservation');
  });

  it('refuses a reservation that was taken while the file was looked at', async () => {
    held(reservation);
    vi.mocked(UploadReservation.findOneAndUpdate).mockResolvedValue(null);
    await expect(claim('image/png')).rejects.toThrow('Upload reservation is no longer available');
  });
});
