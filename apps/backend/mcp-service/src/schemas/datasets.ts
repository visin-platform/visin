import { z } from 'zod';
import { pagination } from './common';

/**
 * A dataset as dataset-service describes it: a zip to download, a summary of
 * what the zip holds, and the image groups imported out of it.
 */
/** What a publisher declares the data is licensed under; the server fills in the name, link and commercial use. */
export const licenseSchema = z
  .object({ id: z.string(), name: z.string(), url: z.string().optional(), commercial: z.boolean().optional() })
  .loose();

export const datasetSchema = z
  .object({
    _id: z.string(),
    name: z.string(),
    description: z.string().optional(),
    /** a person or a group; `name` is the group's, when the caller is in it */
    owner: z
      .object({ kind: z.enum(['user', 'group']), id: z.string(), name: z.string().optional() })
      .loose()
      .optional(),
    /** `private` or `public` */
    visibility: z.string().optional(),
    license: licenseSchema.optional().catch(undefined),
    credit: z.string().optional(),
    /** set when the dataset lives on the Hugging Face Hub: a pointer, never a copy */
    source: z
      .object({ provider: z.string(), repo: z.string(), revision: z.string() })
      .loose()
      .optional()
      .catch(undefined),
    archive: z.object({ filename: z.string(), size: z.number() }).loose().optional(),
    contents: z
      .object({
        entries: z.number(),
        totalBytes: z.number(),
        extensions: z.array(z.object({ ext: z.string(), files: z.number(), bytes: z.number() }).loose()),
        folders: z.array(
          z.object({ path: z.string(), depth: z.number(), files: z.number(), images: z.number() }).loose()
        )
      })
      .loose()
      .optional(),
    groups: z.array(z.object({ name: z.string(), images: z.number(), jsons: z.number() }).loose()).default([]),
    imageCount: z.number().default(0),
    import: z.object({ status: z.string() }).loose().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional()
  })
  .loose();

export const datasetsResponseSchema = z
  .object({
    datasets: z.array(datasetSchema),
    pagination: pagination.optional()
  })
  .loose();

export type Dataset = z.infer<typeof datasetSchema>;
