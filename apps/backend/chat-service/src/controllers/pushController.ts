import type { Request, Response } from 'express';
import { pushConfig, removeSubscription, saveSubscription } from '../services/pushService';
import { unreadFor } from '../services/pushNotify';
import { setRunAlerts, wantsRunAlerts } from '../services/runAlerts';
import { ok } from '@visin/backend-core';

/** GET /push/config: whether this server can send notifications, and the public key a browser subscribes with. */
export async function config(_req: Request, res: Response): Promise<void> {
  res.set('Cache-Control', 'no-store');
  ok(res, await pushConfig());
}

/** POST /push/subscriptions. Re-posted on every app start: a push endpoint can be rotated by the browser. */
export async function subscribe(req: Request, res: Response): Promise<void> {
  const { enabled } = await pushConfig();
  if (!enabled) {
    ok(res, { configured: false });
    return;
  }
  await saveSubscription(req.user!.id, req.body, req.get('user-agent'));
  ok(res, { configured: true });
}

export async function unsubscribe(req: Request, res: Response): Promise<void> {
  await removeSubscription(req.user!.id, req.body.endpoint);
  ok(res);
}

/**
 * GET /push/unread[?conversation=id]: the number of conversations with unread messages, and whether the one named
 * still has some. The service worker asks before showing a push that sat at the push service while the browser was
 * closed, because the message may have been read on another device since.
 */
export async function unread(req: Request, res: Response): Promise<void> {
  const { conversation } = req.query as { conversation?: string };
  res.set('Cache-Control', 'no-store');
  ok(res, await unreadFor(req.user!.id, conversation));
}

/** GET /push/preferences: what this person wants pushed besides messages and calls. */
export async function preferences(req: Request, res: Response): Promise<void> {
  res.set('Cache-Control', 'no-store');
  ok(res, { runs: await wantsRunAlerts(req.user!.id) });
}

export async function savePreferences(req: Request, res: Response): Promise<void> {
  const { runs } = req.body;
  await setRunAlerts(req.user!.id, runs);
  ok(res, { runs });
}
