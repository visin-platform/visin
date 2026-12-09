import { Types } from 'mongoose';
import { BadRequestError, ForbiddenError, NotFoundError, getUploadPolicy } from '@visin/backend-core';
import UploadReservation from '../models/UploadReservation';
import { getMetadata, tryDeleteFile } from '../clients/fileServiceClient';
import { requireActor } from './writeAccessService';

// Datasets (archives, images) moved to dataset-service; visualizations and model checkpoints are what remain here.
type UploadKind = 'visualization' | 'checkpoint';
type ResourceKind = 'visualization' | 'checkpoint';

/**
 * `maxBytes` narrows the policy's ceiling for this one upload (a deployment's checkpoint limit); it can never enlarge
 * it. The reservation outlives the signed URL, so a slow upload that started in time is still claimed.
 */
export async function reserveUpload(
  fileId: string,
  kind: UploadKind,
  parentId: string,
  mimetype: string,
  userId?: string,
  allocationId = new Types.ObjectId().toString(),
  maxBytes?: number
) {
  const policy = getUploadPolicy(fileId, mimetype, kind);
  if (maxBytes !== undefined) policy.maxBytes = Math.min(policy.maxBytes, maxBytes);
  try {
    return await UploadReservation.create({
      fileId,
      kind,
      parentId,
      mimetype,
      maxBytes: policy.maxBytes,
      ownerId: requireActor(userId),
      allocationId,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    const existing = await UploadReservation.findOneAndUpdate(
      {
        fileId,
        kind,
        parentId,
        ownerId: requireActor(userId),
        allocationId,
        mimetype,
        retired: false,
        $or: [{ resourceId: { $exists: false } }, { resourceId: allocationId, resourceKind: kind }]
      },
      { $set: { expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), maxBytes: policy.maxBytes } },
      { returnDocument: 'after' }
    );
    if (!existing) throw new ForbiddenError('Upload reservation belongs to another resource or is retired');
    return existing;
  }
}

export async function claimUpload(
  fileId: string,
  kind: UploadKind,
  parentId: string,
  resourceKind: ResourceKind,
  userId?: string,
  resourceId?: string,
  expectedSize?: number,
  mimetype?: string
) {
  const ownerId = requireActor(userId);
  const reservation = await UploadReservation.findOne({ fileId, kind, parentId, ownerId, retired: false });
  if (!reservation) throw new ForbiddenError('File was not reserved for this upload');
  const target = resourceId || reservation.allocationId;
  if (reservation.resourceId && (reservation.resourceId !== target || reservation.resourceKind !== resourceKind)) {
    throw new ForbiddenError('Upload is already attached to another resource');
  }
  if (!reservation.resourceId && reservation.expiresAt.getTime() <= Date.now())
    throw new ForbiddenError('Upload reservation expired');
  if (mimetype && mimetype !== reservation.mimetype)
    throw new BadRequestError('Upload media type does not match its reservation');
  let size: number;
  try {
    const metadata = await getMetadata(fileId);
    if (!metadata) throw new NotFoundError('File not found');
    size = metadata.size;
  } catch {
    throw new BadRequestError('Uploaded file is not available');
  }
  if (
    !Number.isSafeInteger(size) ||
    !Number.isSafeInteger(reservation.maxBytes) ||
    size <= 0 ||
    size > reservation.maxBytes! ||
    (expectedSize !== undefined && size !== expectedSize)
  ) {
    throw new BadRequestError('Uploaded file size does not match');
  }
  const claimed = await UploadReservation.findOneAndUpdate(
    {
      _id: reservation._id,
      retired: false,
      $or: [
        { resourceId: { $exists: false }, expiresAt: { $gt: new Date() } },
        { resourceId: target, resourceKind }
      ]
    },
    { $set: { resourceId: target, resourceKind } },
    { returnDocument: 'after' }
  );
  if (!claimed) throw new ForbiddenError('Upload reservation is no longer available');
  return { resourceId: target, size };
}

/** Legacy paths have no trustworthy provenance. Retain those bytes for explicit
 * operator reconciliation; ownership of a wrapper is not ownership of a file. */
export async function deleteReservedFile(fileId: string, resourceKind: ResourceKind, resourceId: string) {
  const reservation = await UploadReservation.findOneAndUpdate(
    { fileId, resourceKind, resourceId },
    { $set: { retired: true } },
    { returnDocument: 'after' }
  );
  if (reservation) await tryDeleteFile(fileId);
}
