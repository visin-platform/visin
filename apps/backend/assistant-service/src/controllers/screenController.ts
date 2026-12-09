import { handler, paramId, callerOf } from '@visin/backend-core';
import { answerScreen, screenCallsFor, screenCallsQuerySchema, screenResultSchema } from '../services/screen';

export const answerScreenCall = handler({ body: screenResultSchema }, async ({ body, req }) => {
  await answerScreen(req.user!.id, paramId(req), body);
});

export const listScreenCalls = handler({ query: screenCallsQuerySchema }, ({ query, req }) =>
  screenCallsFor(callerOf(req), paramId(req), query.tab)
);
