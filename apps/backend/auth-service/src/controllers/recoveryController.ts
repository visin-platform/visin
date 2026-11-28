import type { Request, Response } from 'express';
import { BadRequestError } from '@visin/backend-core';
import { revokeAllCredentials } from '../services/adminCredentials';
import { completeRecovery } from '../services/recoveryService';
export async function recoverAccount(req: Request, res: Response) {
  const { token, password } = req.body ?? {};
  if (
    typeof token !== 'string' ||
    !/^[a-f\d]{64}$/.test(token) ||
    typeof password !== 'string' ||
    password.length < 10 ||
    password.length > 200
  )
    throw new BadRequestError('A valid recovery link and a password of 10–200 characters are required');
  const user = await completeRecovery(token, password);
  if (!user) throw new BadRequestError('Recovery link is invalid, expired or already used');
  await revokeAllCredentials(user.id);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ success: true, data: { reset: true } });
}
