import { handler } from '@visin/backend-core';
import * as service from '../services/assistantAdminService';
import {
  keyParamsSchema,
  keySchema,
  modelsQuerySchema,
  pricesSchema,
  settingsSchema,
  usageQuerySchema
} from '../validation/assistantAdminSchemas';

export const getSettings = handler({}, () => service.getSettings());

export const listModels = handler({ query: modelsQuerySchema }, ({ query }) => service.listModels(query));

export const updateSettings = handler({ body: settingsSchema }, ({ body, req }) =>
  service.updateSettings(req.user!.id, body)
);

export const getUsage = handler({ query: usageQuerySchema }, ({ query }) => service.getUsage(query));

export const updatePrices = handler({ body: pricesSchema }, ({ body, req }) =>
  service.updatePrices(req.user!.id, body)
);

export const backfillQuestionPrices = handler({}, ({ req }) => service.backfillQuestionPrices(req.user!.id));

export const refreshModelPrices = handler({}, ({ req }) => service.refreshModelPrices(req.user!.id));

export const saveKey = handler({ params: keyParamsSchema, body: keySchema }, ({ params, body, req }) =>
  service.saveKey(req.user!.id, params.provider, body.key)
);

export const deleteKey = handler({ params: keyParamsSchema }, ({ params, req }) =>
  service.deleteKey(req.user!.id, params.provider)
);
