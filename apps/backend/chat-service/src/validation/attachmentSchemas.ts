import { z } from '@visin/backend-core';

/** Most files one message carries, and the most one file may be: chat is for sharing a result, not for storing data. */
export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_BYTES = 25 * 1024 ** 2;
export const MAX_TRANSCRIPT_LENGTH = 8000;
export const MAX_CAPTION_LENGTH = 32000;

/** A file name as the person's computer has it: shown back, never used as a path. */
const fileName = z
  .string()
  .trim()
  .min(1)
  .max(200)
  // eslint-disable-next-line no-control-regex
  .refine((name) => !/[\u0000-\u001f\u007f/\\]/.test(name), 'A file name cannot hold a slash or a control character');

/** What the browser says it is about to upload, before any URL is minted. */
export const attachmentTicketSchema = z
  .object({
    name: fileName,
    mime: z.string().trim().min(1).max(100),
    size: z.number().int().positive().max(MAX_ATTACHMENT_BYTES)
  })
  .strict();

/** An upload that finished, as the message names it. Its size and type are checked again against the stored file. */
export const attachmentRefSchema = z
  .object({
    fileId: z.string().min(1).max(300),
    name: fileName,
    mime: z.string().trim().min(1).max(100),
    transcript: z.string().trim().min(1).max(MAX_TRANSCRIPT_LENGTH).optional(),
    captions: z
      .object({
        language: z
          .string()
          .trim()
          .max(63)
          // No `i` flag: the published OpenAPI pattern drops flags, so the cases are spelled out.
          .regex(/^[A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*$/),
        webVtt: z
          .string()
          .trim()
          .max(MAX_CAPTION_LENGTH)
          .regex(/^WEBVTT(?:[^\S\r\n][^\r\n]*)?\r?\n/)
      })
      .strict()
      .optional(),
    describedVideoId: z.string().min(1).max(300).optional()
  })
  .strict();

export const attachmentUrlsSchema = z.object({ fileIds: z.array(z.string().min(1).max(300)).min(1).max(50) }).strict();
