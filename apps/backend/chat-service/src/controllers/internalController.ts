import { handler } from '@visin/backend-core';
import { notifyRunFinished } from '../services/runAlerts';
import { runFinishedSchema } from '../validation/runAlertSchemas';

export const runFinished = handler({ body: runFinishedSchema }, async ({ body }) => ({
  delivered: await notifyRunFinished(body)
}));
