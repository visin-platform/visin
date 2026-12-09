import type { Request, Response } from 'express';
import {
  handler,
  listConnections,
  logger,
  NotFoundError,
  parsed,
  revokeRefreshTokensForUser,
  routeParam
} from '@visin/backend-core';
import * as oauth from '../services/oauthService';
import {
  authorizeQuerySchema,
  consentDecisionBodySchema,
  registerClientBodySchema,
  tokenBodySchema
} from '../validation/oauthSchemas';
import { checked } from '../validation/checked';

// The protocol endpoints answer in OAuth's own shapes, not the service's `{ success, data }`.

export const authorizationServerMetadata = (_req: Request, res: Response): void => {
  res.json(oauth.serverMetadata());
};

export const registerOAuthClient = async (req: Request, res: Response): Promise<void> => {
  const body = checked(registerClientBodySchema, req.body ?? {});
  res.status(201).json(await oauth.register(body.client_name, body.redirect_uris));
};

/** The authorization endpoint: sign in first if need be, then the consent screen. */
export const authorize = async (req: Request, res: Response): Promise<void> => {
  const params = await oauth.validateAuthorizeRequest(parsed(authorizeQuerySchema, req.query));
  if (!req.user) {
    res.redirect(oauth.signInUrl(req.originalUrl));
    return;
  }
  res.type('html').send(await oauth.consentScreen(req.user, params));
};

export const authorizeDecision = async (req: Request, res: Response): Promise<void> => {
  res.redirect(await oauth.decide(req.user, parsed(consentDecisionBodySchema, req.body ?? {})));
};

export const token = async (req: Request, res: Response): Promise<void> => {
  const body = tokenBodySchema.safeParse(req.body ?? {});
  // A repeated or non-text field is the client's mistake, answered in the protocol's shape like any other.
  const result = body.success
    ? await oauth.exchangeToken(body.data)
    : { error: 'invalid_request', error_description: 'Each parameter must be sent once, as text' };
  if ('error' in result) res.status(400).json(result);
  else res.json(result);
};

/**
 * The assistants a user has connected.
 *
 * Connections come from authoritative grants; token history alone is never
 * evidence that an assistant can refresh.
 */
export const getConnections = handler({}, ({ req }) => listConnections(req.user!.id));

/**
 * Disconnect an assistant.
 *
 * Revoking the refresh token is what actually cuts it off. Any access token it
 * already holds keeps working until it expires — at most an hour — which is the
 * trade made when access tokens were made stateless, and worth saying plainly
 * in the UI rather than implying the cut is instant.
 */
export const revokeConnection = handler({}, async ({ req }) => {
  const clientId = routeParam(req, 'clientId');
  const revoked = await revokeRefreshTokensForUser(req.user!.id, clientId);

  if (revoked === 0) throw new NotFoundError('No active connection for that application');

  logger.info('OAuth connection revoked', { userId: req.user!.id, clientId, revoked });
  return { clientId, revoked };
});
