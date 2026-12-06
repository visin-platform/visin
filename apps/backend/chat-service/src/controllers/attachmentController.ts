import type { Request, Response } from 'express';
import { downloadUrls, reserveUpload } from '../services/attachments';
import { paramId, ok } from '@visin/backend-core';

/** POST /conversations/:id/attachments: where to upload one file. The file is named in a message once it is there. */
export async function ticket(req: Request, res: Response): Promise<void> {
  ok(res, await reserveUpload(req, paramId(req), req.body), 201);
}

/** POST /conversations/:id/attachment-urls: signed addresses to read files of messages this person can see. */
export async function urls(req: Request, res: Response): Promise<void> {
  const { fileIds } = req.body;
  res.set('Cache-Control', 'no-store');
  ok(res, await downloadUrls(req, paramId(req), fileIds));
}
