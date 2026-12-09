import { handler } from '@visin/backend-core';
import { getUserGroups } from '../clients/projectGroupsClient';
import { getWriteCapabilities } from '../services/writeCapabilitiesService';
import { tokenProjectId } from '../middleware/projectTokenContext';
import { writeCapabilitiesQuerySchema } from '../validation/writeCapabilitiesSchemas';

export const getCapabilities = handler({ query: writeCapabilitiesQuerySchema }, async ({ query, req, res }) => {
  const data = await getWriteCapabilities(query.kind, query.ids, tokenProjectId() ? undefined : req.user?.id);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});

export const getGroups = handler({}, async ({ req, res }) => {
  const data = tokenProjectId() ? [] : await getUserGroups(req.user?.id);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});
