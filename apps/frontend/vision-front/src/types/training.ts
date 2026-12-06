import { PaginatedResponse } from './api';
import type { components } from './generated/visionApi';
import type { HubModelLink } from '../providers/huggingFace';
import type { StoredModelLink } from '../providers/visin';
import type { DatasetSourceKind } from './providers';

/** Where a run's data came from: a Visin dataset, a store, or something Visin only names. */
export interface DatasetReference {
  source: DatasetSourceKind;
  id?: string;
  name: string;
  revision?: string;
  archiveRevision?: string;
}

/** A pointer to a model on a store: one variant per store a model can be linked from. */
export type ModelLink = HubModelLink | StoredModelLink;

/**
 * A model linked to a run: on a store, pinned to the revision the run produced, or a file this deployment keeps. The
 * fields beyond these are the provider's own.
 */
interface ModelReferenceFields {
  _id: string;
  epoch?: number;
  addedAt: string;
}
export type HubModelReference = HubModelLink & ModelReferenceFields;
export type StoredModelReference = StoredModelLink & ModelReferenceFields;
export type ModelReference = HubModelReference | StoredModelReference;

type TrainingSchema = components['schemas']['Training'];

/** What a run was started from, so it can be reproduced; filled in by the pipeline's client. */
export type Provenance = components['schemas']['Provenance'];

/**
 * A run, as the API spec describes it. Its dataset and models keep this front's types, which are keyed by the store
 * registries in `types/providers.ts`.
 */
export type Training = Omit<TrainingSchema, 'dataset' | 'models'> & {
  dataset?: DatasetReference;
  /** Models linked to this run: a pointer to the Hub, or a checkpoint kept here */
  models?: ModelReference[];
};

export interface CreateTrainingData {
  uuid?: string;
  name: string;
  description?: string;
  /** an empty string removes the note */
  notes?: string;
  datasetId?: string;
  dataset?: DatasetReference;
  configId?: string;
  projectId?: string;
  status?: 'pending' | 'running' | 'completed' | 'failed' | 'stalled';
  tags?: string[];
  lastSeenAt?: string;
  startTime?: string;
  endTime?: string;
  metadata?: Record<string, unknown>;
}

export interface DeletedTrainingsResponse {
  success: boolean;
  data: {
    trainings: Training[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface TrainingsPaginatedResponse extends PaginatedResponse<Training> {
  data: {
    trainings: Training[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}
