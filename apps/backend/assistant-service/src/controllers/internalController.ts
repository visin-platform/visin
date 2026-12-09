import { handler } from '@visin/backend-core';
import { assistantCapabilities } from '../services/capabilities';
import { prepareQuestion, resolveAssistant } from '../services/questions';
import { cancelMessageRuns, cancelRunsFor } from '../services/runService';
import {
  cancelMessageRunsSchema,
  cancelRunsSchema,
  capabilitiesQuerySchema,
  prepareQuestionSchema,
  resolveAssistantSchema
} from '../validation/internalSchemas';

export const prepare = handler({ body: prepareQuestionSchema }, ({ body }) => prepareQuestion(body));

export const resolve = handler({ body: resolveAssistantSchema }, ({ body }) => resolveAssistant(body));

export const cancelRuns = handler({ body: cancelRunsSchema }, async ({ body }) => {
  await cancelRunsFor(body);
  return {};
});

export const cancelMessage = handler({ body: cancelMessageRunsSchema }, async ({ body }) => {
  await cancelMessageRuns(body);
  return {};
});

export const capabilities = handler({ query: capabilitiesQuerySchema }, ({ query }) =>
  assistantCapabilities(query.userId)
);
