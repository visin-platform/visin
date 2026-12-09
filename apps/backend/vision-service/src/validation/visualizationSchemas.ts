import { z } from '@visin/backend-core';
import { MAX_PAGE_SIZE } from './common';

const UPLOAD_URL_REQUIRED_MSG = 'epoch_uuid, filename, type, and mimetype are required';

export const getVisualizationUploadUrlBodySchema = z.object({
  visualization_uuid: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[A-Za-z0-9_-]+$/)
    .optional(),
  epoch_uuid: z.string().min(1, UPLOAD_URL_REQUIRED_MSG),
  filename: z.string().min(1, UPLOAD_URL_REQUIRED_MSG),
  type: z.string().min(1, UPLOAD_URL_REQUIRED_MSG),
  mimetype: z.string().min(1, UPLOAD_URL_REQUIRED_MSG)
});

const VISUALIZATION_REQUIRED_MSG =
  'epoch_uuid, visualization_uuid, filename, type, fileId, mimetype, and size are required';

export const createVisualizationBodySchema = z.object({
  epoch_uuid: z.string().min(1, VISUALIZATION_REQUIRED_MSG),
  visualization_uuid: z.string().min(1, VISUALIZATION_REQUIRED_MSG),
  filename: z.string().min(1, VISUALIZATION_REQUIRED_MSG),
  type: z.string().min(1, VISUALIZATION_REQUIRED_MSG),
  fileId: z.string().min(1, VISUALIZATION_REQUIRED_MSG),
  mimetype: z.string().min(1, VISUALIZATION_REQUIRED_MSG),
  size: z.coerce.number({ error: VISUALIZATION_REQUIRED_MSG }),
  metadata: z.unknown().optional()
});

export const getVisualizationsByEpochQuerySchema = z.object({
  type: z.string().optional()
});
export type GetVisualizationsByEpochQuery = z.infer<typeof getVisualizationsByEpochQuerySchema>;

export const getVisualizationsByTrainingQuerySchema = z.object({
  type: z.string().optional(),
  limit: z.coerce.number().int().positive().max(MAX_PAGE_SIZE).default(50),
  page: z.coerce.number().int().positive().default(1),
  projectId: z.string().optional(),
  includeUrls: z.string().default('true'),
  /**
   * With `projectId`: only this many of each run's newest frames, for a gallery that shows a few per run. The runs
   * then come a page at a time, `limit` runs a page.
   */
  perTraining: z.coerce.number().int().positive().max(24).optional(),
  /** With a training: only this epoch's images, so a page of them is not spent on newer epochs. */
  epoch: z.coerce.number().int().min(0).optional(),
  /** With a training: only images whose file name contains this, ignoring case (a frame, say), across every page. */
  search: z.string().trim().min(1).max(200).optional()
});
export type GetVisualizationsByTrainingQuery = z.infer<typeof getVisualizationsByTrainingQuerySchema>;

export const getVisualizationTypesQuerySchema = z.object({
  training_uuid: z.string().optional(),
  epoch_uuid: z.string().optional()
});
export type GetVisualizationTypesQuery = z.infer<typeof getVisualizationTypesQuerySchema>;
