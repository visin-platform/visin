import { created, handler, paramId, callerOf } from '@visin/backend-core';
import { downloadUrls, reserveUpload } from '../services/attachments';
import { attachmentTicketSchema, attachmentUrlsSchema } from '../validation/attachmentSchemas';

/** POST /conversations/:id/attachments: where to upload one file. The file is named in a message once it is there. */
export const ticket = handler({ body: attachmentTicketSchema }, async ({ body, req }) =>
  created(await reserveUpload(callerOf(req), paramId(req), body))
);

/** POST /conversations/:id/attachment-urls: signed addresses to read files of messages this person can see. */
export const urls = handler({ body: attachmentUrlsSchema }, ({ body, req, res }) => {
  res.set('Cache-Control', 'no-store');
  return downloadUrls(callerOf(req), paramId(req), body.fileIds);
});
