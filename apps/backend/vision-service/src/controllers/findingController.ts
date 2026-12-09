import type { Request } from 'express';
import { created, handler, respond, routeParam, UnauthorizedError } from '@visin/backend-core';
import * as findingService from '../services/findingService';
import {
  createFindingBodySchema,
  exportFindingQuerySchema,
  listFindingsQuerySchema
} from '../validation/findingSchemas';

/**
 * Who is writing, as the record should name them.
 *
 * `req.apiKey` being set means software is acting — an assistant over MCP or a
 * script — and the label is the credential's own name, so a finding reads
 * "Claude" rather than an opaque id. A request with no key is a person in the
 * app.
 */
const authorOf = (req: Request): findingService.Author => {
  if (!req.user?.id) throw new UnauthorizedError('Not authenticated');

  return req.apiKey
    ? { kind: 'assistant', label: req.apiKey.label, userId: req.user.id }
    : { kind: 'person', label: req.user.name || req.user.email || 'You', userId: req.user.id };
};

export const getFindings = handler({ query: listFindingsQuerySchema }, ({ query, req }) =>
  findingService.listFindings(req.user?.id, query)
);

export const getFindingById = handler({}, ({ req }) => findingService.getFinding(routeParam(req), req.user?.id));

/**
 * The finding as a `.tex` section.
 *
 * Answers with the source rather than a file download so the same endpoint
 * serves the app's download button and an assistant asking for it over MCP —
 * one of those needs a Blob and the other needs a string.
 */
export const exportFinding = handler({ query: exportFindingQuerySchema }, ({ query, req }) =>
  findingService.exportFindingAsLatex(routeParam(req), req.user?.id, {
    selectBy: query.selectBy,
    direction: query.direction,
    metrics: query.metrics
  })
);

export const createFinding = handler({ body: createFindingBodySchema }, async ({ body, req }) =>
  created(await findingService.createFinding(body, authorOf(req)), 'Finding recorded')
);

export const deleteFinding = handler({}, async ({ req }) => {
  await findingService.deleteFinding(routeParam(req), req.user?.id);
  return respond(undefined, { message: 'Finding deleted' });
});
