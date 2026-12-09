import { created, handler, routeParam } from '@visin/backend-core';
import * as configService from '../services/configService';
import {
  createConfigBodySchema,
  createConfigFromJsonBodySchema,
  getAllConfigsQuerySchema
} from '../validation/configSchemas';

export const getAllConfigs = handler({ query: getAllConfigsQuerySchema }, ({ query, req }) =>
  configService.getAllConfigs(query, req.user?.id)
);

// Get configs for a training (configs associated with training through selection)
export const getConfigsByTraining = handler({}, ({ req }) =>
  configService.getConfigsByTraining(routeParam(req, 'trainingId') || routeParam(req) || '', req.user?.id)
);

export const getConfigById = handler({}, ({ req }) => configService.getConfigById(routeParam(req), req.user?.id));

export const getConfigByUuid = handler({}, ({ req }) =>
  configService.getConfigByUuid(routeParam(req, 'uuid'), req.user?.id)
);

export const createConfig = handler({ body: createConfigBodySchema }, async ({ body, req }) =>
  created(await configService.createConfig(body, req.user?.id), 'Config created successfully')
);

// Create config from JSON file
export const createConfigFromJson = handler({ body: createConfigFromJsonBodySchema }, async ({ body, req }) =>
  created(await configService.createConfig(body, req.user?.id), 'Config created successfully')
);
