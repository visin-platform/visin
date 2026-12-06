import { ok } from '@visin/backend-core';
import type { Request, Response } from 'express';
import * as admin from '../services/adminGroupService';
import { groupIdOf, parseMembershipChange } from '../validation/adminGroupInput';

export const getGroup = async (req: Request, res: Response): Promise<void> => {
  ok(res, await admin.getGroup(groupIdOf(req.params.id)));
};

export const changeMembership = async (req: Request, res: Response): Promise<void> => {
  if (!['PUT', 'DELETE'].includes(req.method)) {
    res.status(405).json({ success: false, message: 'Use PUT or DELETE' });
    return;
  }
  const change = parseMembershipChange(req.params, req.body, req.method === 'DELETE');
  ok(res, await admin.changeMembership(req.user!.id, change));
};
