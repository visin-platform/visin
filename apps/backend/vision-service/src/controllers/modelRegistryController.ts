import { handler } from '@visin/backend-core';
import { listModels } from '../services/modelRegistryService';
import { listModelsQuerySchema } from '../validation/modelRegistrySchemas';

// Hub models linked to runs the caller may see
export const getModels = handler({ query: listModelsQuerySchema }, ({ query, req }) => listModels(req.user?.id, query));
