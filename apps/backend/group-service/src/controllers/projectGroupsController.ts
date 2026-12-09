import { handler } from '@visin/backend-core';
import * as service from '../services/projectGroupsService';
import { projectGroupsBodySchema } from '../validation/projectGroupsSchemas';

export const getProjectGroups = handler({ body: projectGroupsBodySchema }, async ({ body, res }) => {
  const data = await service.getProjectGroups(body);
  res.setHeader('Cache-Control', 'no-store');
  return data;
});
