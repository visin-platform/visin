import { handler, UnauthorizedError } from '@visin/backend-core';
import { linkGoogleAccount } from '../services/googleLinkService';
import { continueAlone } from './sessionCookie';
import { linkGoogleBodySchema } from '../validation/authSchemas';

export const linkGoogle = handler({ body: linkGoogleBodySchema }, async ({ body, req, res }) => {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  const user = await linkGoogleAccount(req.user.id, req.user.tokenVersion, body.currentPassword, body.idToken);
  // Linking bumped tokenVersion: keep this session, end the others.
  await continueAlone(req, res, user);
});
