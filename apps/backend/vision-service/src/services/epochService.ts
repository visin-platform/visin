import { touchTraining } from './trainingHeartbeatService';
import { assertResourceWrite } from './writeAccessService';
import { epochUuidFor } from '../utils/epochUuid';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '@visin/backend-core';
import Epoch, { IEpoch } from '../models/Epoch';
import Training, { ITraining } from '../models/Training';
import { trashRunEvaluations } from './runEvaluations';
import { checkProjectAccess, isWithinTokenScope } from './projectAccessService';
import type { z } from '@visin/backend-core';
import type { GetEpochsByTrainingQuery, createEpochsBatchBodySchema } from '../validation/epochSchemas';
import { MAX_PAGE_SIZE } from '../validation/common';

type CreateEpochsBatchData = z.infer<typeof createEpochsBatchBodySchema>;

interface CreateEpochData {
  trainingId: string;
  training_uuid: string;
  epoch_uuid?: string;
  epoch: number;
  timestamp?: Date;
  results: unknown;
  learning_rate?: number;
  epoch_time?: number;
  system_info?: unknown;
  metadata?: unknown;
}

interface CreateEpochFromJsonData {
  trainingId?: string;
  training_uuid?: string;
  epoch_uuid?: string;
  epoch: number;
  timestamp?: Date;
  results: unknown;
  learning_rate?: number;
  epoch_time?: number;
  metadata?: unknown;
}

interface UpdateEpochData {
  timestamp?: Date;
  results?: Record<string, unknown>;
  learning_rate?: number;
  epoch_time?: number;
  metadata?: Record<string, unknown>;
}

const assertTrainingAccess = async (
  training: ITraining | null | undefined,
  userId: string | undefined,
  tokenProjectId?: string,
  tokenScopeMessage = false
) => {
  // Only an existing live training can inherit access from its project.
  if (!training || training.deletedAt || !(await checkProjectAccess(userId, training.projectId))) {
    throw new ForbiddenError();
  }

  if (!isWithinTokenScope(tokenProjectId, training.projectId)) {
    throw new ForbiddenError(tokenScopeMessage ? 'Training does not belong to the token\'s project' : undefined);
  }
};

const getTrainingByIdOrThrow = async (trainingId: string, message = 'Training not found') => {
  const training = await Training.findById(trainingId);
  if (!training) {
    throw new NotFoundError(message);
  }
  return training;
};

const getEpochByIdOrThrow = async (id: string) => {
  const epoch = await Epoch.findById(id);

  if (!epoch || epoch.deletedAt) {
    throw new NotFoundError('Epoch not found');
  }

  return epoch;
};

export const getEpochsByTraining = async (
  trainingId: string,
  { page, limit, sortBy, order }: GetEpochsByTrainingQuery,
  userId: string | undefined
) => {
  const training = await getTrainingByIdOrThrow(trainingId);
  await assertTrainingAccess(training, userId);

  const filter = { trainingId, deletedAt: null };
  let query = Epoch.find(filter).sort({ [sortBy]: order });

  if (page && limit) {
    const numericPage = Number(page);
    const numericLimit = Number(limit);
    const skip = (numericPage - 1) * numericLimit;
    query = query.skip(skip).limit(numericLimit);

    const [epochs, total] = await Promise.all([
      query,
      Epoch.countDocuments(filter)
    ]);

    return {
      epochs,
      pagination: {
        page: numericPage,
        limit: numericLimit,
        total,
        pages: Math.ceil(total / numericLimit)
      }
    };
  }

  const epochs = await query.limit(MAX_PAGE_SIZE);
  return {
    epochs,
    total: epochs.length
  };
};

export const getEpochById = async (id: string, userId: string | undefined) => {
  const epoch = await getEpochByIdOrThrow(id);
  const training = await Training.findById(epoch.trainingId);
  await assertTrainingAccess(training, userId);
  return epoch;
};

export const getEpochByUuid = async (uuid: string, userId: string | undefined) => {
  const epoch = await Epoch.findOne({ epoch_uuid: uuid });

  if (!epoch || epoch.deletedAt) {
    throw new NotFoundError('Epoch not found');
  }

  const training = await Training.findById(epoch.trainingId);
  await assertTrainingAccess(training, userId);
  return epoch;
};

/**
 * The ids for epochs posted without one: the derived one or, where a deleted epoch still holds it (deleted ids stay
 * reserved), the next in its sequence. So a deleted epoch can be sent again, and sending it twice is still refused.
 */
const unnamedEpochUuids = async (rows: { uuid: string; epoch: number }[]): Promise<string[]> => {
  const ids = rows.map(({ uuid, epoch }) => epochUuidFor(uuid, epoch));
  let unsure = ids.map((_, index) => index);
  for (let sending = 2; unsure.length > 0; sending++) {
    const held = await Epoch.find({ epoch_uuid: { $in: unsure.map((i) => ids[i]) }, deletedAt: { $ne: null } }).select('epoch_uuid').lean();
    const reserved = new Set(held.map((row) => row.epoch_uuid));
    unsure = unsure.filter((i) => reserved.has(ids[i]));
    for (const i of unsure) ids[i] = epochUuidFor(rows[i].uuid, rows[i].epoch, sending);
  }
  return ids;
};

export const createEpoch = async (
  data: CreateEpochData,
  userId: string | undefined,
  tokenProjectId?: string
) => {
  const training = await getTrainingByIdOrThrow(data.trainingId);
  await assertTrainingAccess(training, userId, tokenProjectId, true);
  await assertResourceWrite(training, userId);

  const epochUuid = data.epoch_uuid || (await unnamedEpochUuids([{ uuid: training.uuid, epoch: data.epoch }]))[0];

  const epochData = new Epoch({
    trainingId: data.trainingId,
    training_uuid: training.uuid,
    epoch_uuid: epochUuid,
    epoch: data.epoch,
    timestamp: data.timestamp || new Date(),
    results: data.results,
    learning_rate: data.learning_rate,
    epoch_time: data.epoch_time,
    system_info: data.system_info,
    metadata: data.metadata
  });

  const savedEpoch = await epochData.save();
  await Training.findByIdAndUpdate(data.trainingId, { updatedAt: new Date() });

  await touchTraining(savedEpoch.trainingId);
  return savedEpoch;
};

export const updateEpoch = async (
  id: string,
  updateData: UpdateEpochData,
  userId: string | undefined,
  tokenProjectId?: string
) => {
  const epoch = await getEpochByIdOrThrow(id);
  const training = await Training.findById(epoch.trainingId);
  await assertTrainingAccess(training, userId, tokenProjectId, true);
  await assertResourceWrite(training, userId);

  if (updateData.timestamp !== undefined) epoch.timestamp = updateData.timestamp;
  if (updateData.results !== undefined) epoch.results = updateData.results;
  if (updateData.learning_rate !== undefined) epoch.learning_rate = updateData.learning_rate;
  if (updateData.epoch_time !== undefined) epoch.epoch_time = updateData.epoch_time;
  if (updateData.metadata !== undefined) epoch.metadata = updateData.metadata;

  const saved = await epoch.save();
  await touchTraining(saved.trainingId);
  return saved;
};

/**
 * Soft-delete one epoch together with the test results recorded against it.
 *
 * vision-front's per-epoch delete calls this route, which did not exist, so the
 * action could only ever fail. The results share the epoch's timestamp, and only
 * live ones take it — the same rule a training delete follows, so restoring that
 * training later leaves this epoch deleted.
 */
export const deleteEpoch = async (
  id: string,
  userId: string | undefined,
  tokenProjectId?: string
) => {
  const epoch = await getEpochByIdOrThrow(id);
  const training = await Training.findById(epoch.trainingId);
  await assertTrainingAccess(training, userId, tokenProjectId, true);
  await assertResourceWrite(training, userId);

  const now = new Date();
  epoch.deletedAt = now;
  await epoch.save();
  await trashRunEvaluations({ epochUuids: [epoch.epoch_uuid] }, now);
  await Training.findByIdAndUpdate(epoch.trainingId, { updatedAt: now });
};

export const createEpochFromJson = async (
  data: CreateEpochFromJsonData,
  userId: string | undefined,
  tokenProjectId?: string
) => {
  let training: ITraining;
  let trainId: string;
  let trainUuid: string;

  if (data.trainingId) {
    training = await getTrainingByIdOrThrow(data.trainingId, `Training not found with id: ${data.trainingId}`);
    trainId = data.trainingId;
    trainUuid = training.uuid;
  } else if (data.training_uuid) {
    const foundTraining = await Training.findOne({ uuid: data.training_uuid });
    if (!foundTraining) {
      throw new NotFoundError(`Training not found with uuid: ${data.training_uuid}`);
    }
    training = foundTraining;
    trainId = training._id.toString();
    trainUuid = data.training_uuid;
  } else {
    throw new BadRequestError('Either trainingId or training_uuid is required');
  }

  await assertTrainingAccess(training, userId, tokenProjectId, true);
  await assertResourceWrite(training, userId);

  const epochUuid = data.epoch_uuid || (await unnamedEpochUuids([{ uuid: trainUuid, epoch: data.epoch }]))[0];
  if (await Epoch.findOne({ epoch_uuid: epochUuid })) {
    throw new ConflictError(`Epoch with uuid ${epochUuid} already exists`);
  }

  const epochData = new Epoch({
    trainingId: trainId,
    training_uuid: trainUuid,
    epoch_uuid: epochUuid,
    epoch: data.epoch,
    timestamp: data.timestamp || new Date(),
    results: data.results,
    learning_rate: data.learning_rate,
    epoch_time: data.epoch_time,
    metadata: data.metadata
  });

  const savedEpoch = await epochData.save();
  await Training.findByIdAndUpdate(trainId, { updatedAt: new Date() });

  await touchTraining(savedEpoch.trainingId);
  return savedEpoch;
};

export const createEpochsBatch = async (
  { epochs }: CreateEpochsBatchData,
  userId: string | undefined,
  tokenProjectId?: string
) => {
  const uniqueTrainingIds = [...new Set(epochs.map((epoch) => epoch.trainingId))];
  const trainings = await Training.find({ _id: { $in: uniqueTrainingIds } });
  const trainingById = new Map(trainings.map((training) => [training._id.toString(), training]));

  for (const trainingId of uniqueTrainingIds) {
    const training = trainingById.get(trainingId);
    if (!training || training.deletedAt || !(await checkProjectAccess(userId, training.projectId)) || !isWithinTokenScope(tokenProjectId, training.projectId)) {
      throw new ForbiddenError();
    }
    await assertResourceWrite(training, userId);
  }

  // After the checks: an epoch's id is derived from its run's uuid.
  const uuidOf = (trainingId: string) => trainingById.get(trainingId)!.uuid;
  const unnamed = epochs.filter((epoch) => !epoch.epoch_uuid);
  const derived = await unnamedEpochUuids(unnamed.map((epoch) => ({ uuid: uuidOf(epoch.trainingId), epoch: epoch.epoch })));
  const derivedFor = new Map(unnamed.map((epoch, index) => [epoch, derived[index]]));
  const preparedEpochs = epochs.map((epoch) => ({
    ...epoch,
    training_uuid: uuidOf(epoch.trainingId),
    epoch_uuid: epoch.epoch_uuid || derivedFor.get(epoch)!,
    timestamp: epoch.timestamp || new Date()
  }));

  let savedEpochs: IEpoch[];
  let existing: string[] = [];
  try {
    savedEpochs = await Epoch.insertMany(preparedEpochs, { ordered: false, throwOnValidationError: true });
  } catch (error) {
    const failure = error as { writeErrors?: { code?: number; err?: { code?: number }; index: number }[]; insertedDocs?: IEpoch[] };
    if (!failure.writeErrors?.length || failure.writeErrors.some(row => (row.code ?? row.err?.code) !== 11000)) throw error;
    savedEpochs = failure.insertedDocs ?? [];
    existing = failure.writeErrors.map(row => preparedEpochs[row.index].epoch_uuid);
  }

  await Training.updateMany(
    { _id: { $in: uniqueTrainingIds } },
    { updatedAt: new Date() }
  );

  await Promise.all(uniqueTrainingIds.map(touchTraining));
  return { epochs: savedEpochs, existing };
};
