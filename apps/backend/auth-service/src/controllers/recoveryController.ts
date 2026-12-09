import { BadRequestError, handler } from '@visin/backend-core';
import { revokeAllCredentials } from '../services/adminCredentials';
import { completeRecovery } from '../services/recoveryService';
import { recoverBodySchema } from '../validation/authSchemas';
import { checked } from '../validation/checked';

export const recoverAccount = handler({}, async ({ req, res }) => {
  const { token, password } = checked(recoverBodySchema, req.body ?? {});
  const user = await completeRecovery(token, password);
  if (!user) throw new BadRequestError('Recovery link is invalid, expired or already used');
  await revokeAllCredentials(user.id);
  res.setHeader('Cache-Control', 'no-store');
  return { reset: true };
});
