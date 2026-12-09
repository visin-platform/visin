import { handler } from '@visin/backend-core';
import { listActivity } from '../services/activityService';
import { activityQuerySchema } from '../validation/activitySchemas';

/** What a person or a group has been doing in public; the same for everyone who asks. */
export const getPublicActivity = handler({ query: activityQuerySchema }, ({ query }) => listActivity(query));
