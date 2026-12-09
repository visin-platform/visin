import { handler } from '@visin/backend-core';
import { pushConfig, removeSubscription, saveSubscription } from '../services/pushService';
import { unreadFor } from '../services/pushNotify';
import { setRunAlerts, wantsRunAlerts } from '../services/runAlerts';
import { pushSubscriptionSchema, unreadQuerySchema, unsubscribeSchema } from '../validation/pushSchemas';
import { pushPreferencesSchema } from '../validation/runAlertSchemas';

/** GET /push/config: whether this server can send notifications, and the public key a browser subscribes with. */
export const config = handler({}, ({ res }) => {
  res.set('Cache-Control', 'no-store');
  return pushConfig();
});

/** POST /push/subscriptions. Re-posted on every app start: a push endpoint can be rotated by the browser. */
export const subscribe = handler({ body: pushSubscriptionSchema }, async ({ body, req }) => {
  const { enabled } = await pushConfig();
  if (!enabled) return { configured: false };
  await saveSubscription(req.user!.id, body, req.get('user-agent'));
  return { configured: true };
});

export const unsubscribe = handler({ body: unsubscribeSchema }, async ({ body, req }) => {
  await removeSubscription(req.user!.id, body.endpoint);
});

/**
 * GET /push/unread[?conversation=id]: the number of conversations with unread messages, and whether the one named
 * still has some. The service worker asks before showing a push that sat at the push service while the browser was
 * closed, because the message may have been read on another device since.
 */
export const unread = handler({ query: unreadQuerySchema }, ({ query, req, res }) => {
  res.set('Cache-Control', 'no-store');
  return unreadFor(req.user!.id, query.conversation);
});

/** GET /push/preferences: what this person wants pushed besides messages and calls. */
export const preferences = handler({}, async ({ req, res }) => {
  res.set('Cache-Control', 'no-store');
  return { runs: await wantsRunAlerts(req.user!.id) };
});

export const savePreferences = handler({ body: pushPreferencesSchema }, async ({ body, req }) => {
  await setRunAlerts(req.user!.id, body.runs);
  return { runs: body.runs };
});
