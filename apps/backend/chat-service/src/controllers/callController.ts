import { created, handler, noContent, NotFoundError, paramId, routeParam, callerOf } from '@visin/backend-core';
import type { Request, Response } from 'express';
import * as calls from '../services/callService';
import { iceConfig, iceMode } from '../services/iceService';
import { callDeviceSchema, callSignalSchema } from '../validation/callSchemas';

/** Every call route but the settings answer says 404 where calls are turned off, as if they did not exist. */
export function requireCallsEnabled(_req: Request, _res: Response, next: (error?: unknown) => void): void {
  next(calls.callsEnabled() ? undefined : new NotFoundError('Calls are turned off'));
}

/**
 * GET /calls/config: whether calls are on and how far they reach on this server, for hiding the call buttons and for
 * telling the person why a call may not connect. `relay` false means some networks will not connect.
 */
export const config = handler({}, ({ res }) => {
  const mode = iceMode();
  res.set('Cache-Control', 'no-store');
  return { enabled: calls.callsEnabled(), mode, relay: mode === 'cloudflare' || mode === 'turn' };
});

/** GET /calls/ice-servers: fresh credentials every time, so never cached. */
export const iceServers = handler({}, ({ res }) => {
  res.set('Cache-Control', 'no-store');
  return iceConfig();
});

export const current = handler({}, ({ req }) => calls.currentCall(callerOf(req)));

export const start = handler({ body: callDeviceSchema }, async ({ body, req }) =>
  created(await calls.startCall(callerOf(req), paramId(req), body.deviceId))
);

const callId = (req: Request) => routeParam(req, 'callId');

export const accept = handler({ body: callDeviceSchema }, ({ body, req }) =>
  calls.acceptCall(callerOf(req), callId(req), body.deviceId)
);

export const decline = handler({}, ({ req }) => calls.declineCall(callerOf(req), callId(req)));

export const end = handler({}, ({ req }) => calls.endCall(callerOf(req), callId(req)));

export const signal = handler({ body: callSignalSchema }, async ({ body, req }) => {
  await calls.relaySignal(callerOf(req), callId(req), body.deviceId, body.data);
  return noContent();
});
