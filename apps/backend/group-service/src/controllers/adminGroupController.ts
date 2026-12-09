import { handler, reply } from '@visin/backend-core';
import * as admin from '../services/adminGroupService';
import { groupIdOf, parseMembershipChange } from '../validation/adminGroupInput';

export const getGroup = handler({}, ({ req }) => admin.getGroup(groupIdOf(req.params.id)));

export const changeMembership = handler({}, async ({ req, res }) => {
  if (!['PUT', 'DELETE'].includes(req.method)) {
    reply(res, { message: 'Use PUT or DELETE' }, 405);
    return;
  }
  // oxlint-disable-next-line visin/no-unchecked-body -- parseMembershipChange checks it
  const change = parseMembershipChange(req.params, req.body, req.method === 'DELETE');
  return admin.changeMembership(req.user!.id, change);
});
