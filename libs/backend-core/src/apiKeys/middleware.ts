import { errorMessage } from '../errors/errorMessage';
import mongoose from 'mongoose';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { logger } from '../logging/logger';
import { ForbiddenError, ServiceUnavailableError, UnauthorizedError } from '../errors/HttpError';
import { looksLikeApiKey } from './crypto';
import { verifyApiKey } from './service';
import { looksLikeAccessToken, verifyAccessToken } from '../oauth/tokens';
import { readScope, writeScope, type ApiKeyDomain, type ApiKeyScope } from './types';
import { activityIsStale, recordActivity } from '../activity/lastActive';
import { bearerToken } from '../auth/bearer';
import { usersCollection } from '../db/sharedCollections';

/**
 * Request-scoped facts about the key a request arrived on.
 *
 * Absent on ordinary session requests, which is itself the signal a handler
 * needs: `req.apiKey` being set means software is acting, not a person at a
 * keyboard.
 */
export interface ApiKeyContext {
  /** the key document's id — stable, unlike the token, so it is what to log */
  keyId: string;
  scopes: ApiKeyScope[];
  /** what the owner called it */
  label: string;
  /** the scope this particular request had to carry */
  required: ApiKeyScope;
  /**
   * The one project the key is limited to. The service enforces it: only it
   * knows which project a request touches.
   */
  projectId?: string;
}

export interface ApiKeyAuthOptions {
  /**
   * The MCP resource an OAuth access token must be bound to (RFC 8707).
   * Defaults to `MCP_PUBLIC_URL`; a token minted for anything else is refused,
   * and with neither set every OAuth access token is.
   */
  audience?: string;
  /**
   * Sub-paths that are reads despite arriving as a POST.
   *
   * Matched against `req.path`, which is relative to where the middleware is
   * mounted — so a comparison endpoint mounted under `/api/trainings` is
   * `/compare` here. Without this a read-only key could not call
   * `POST /api/trainings/compare`, which reads two runs and writes nothing.
   */
  readPaths?: RegExp[];
  /**
   * What a project-limited key gets outside the domains a project holds.
   *
   * By default it is refused. A service that serves public data to anyone sets
   * this, and the key's reads then go on as an anonymous caller's would: public
   * data, never the key owner's private data. A pipeline key that trains on a
   * public dataset needs that, and nothing else of the owner's is reachable.
   * Writes are refused either way.
   */
  anonymousReadsWhenProjectLimited?: boolean;
  /** Dataset reads use the pipeline scope; the service confines them to its project owner. */
  projectLimitedDatasetReads?: boolean;
}

/** What both verifiers answer with, so the handler treats them identically. */
interface Verified {
  ok: boolean;
  rejection?: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  keyId?: string;
  label?: string;
  scopes?: ApiKeyScope[];
  projectId?: string;
  issuedAt?: number;
  createdAt?: Date;
}

/** The domains that sit inside a project, and so the only ones a project-limited key may reach. */
const PROJECT_DOMAINS: ReadonlySet<ApiKeyDomain> = new Set(['vision', 'analysis']);

const verifiedAccessToken = (token: string, audience?: string): Verified => {
  // No default audience. A deployment accepts tokens for the MCP server it
  // names and nothing else; checking against some other deployment's address
  // when none is configured would be a guess about whose tokens to trust.
  const expected = audience || process.env.MCP_PUBLIC_URL;
  if (!expected) {
    return { ok: false, rejection: 'no-audience-configured' };
  }
  const result = verifyAccessToken(token, expected.replace(/\/$/, ''));

  return {
    ok: result.ok,
    rejection: result.rejection,
    userId: result.userId,
    userEmail: result.email,
    userName: result.name,
    // The client id, not the token's `jti`: that rotates hourly and would make
    // one connection look like a new actor on every refresh.
    keyId: result.clientId,
    label: result.clientName,
    issuedAt: result.issuedAt,
    scopes: result.scopes
  };
};

/** Reads, by method. Everything else is treated as a write. */
const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Authenticate an API key, and gate it on the scope the request needs.
 *
 * Mounted per route group rather than once globally, because a service can
 * serve more than one domain — vision-service answers for both `vision` and
 * `dataset` — and because forgetting to mount it fails closed: a new route
 * group without this middleware simply does not accept API keys, and the JWT
 * middleware behind it answers 401. The opposite arrangement (one global mount
 * that guesses the domain) fails open on exactly the same mistake.
 *
 * Runs *before* `authenticateToken`/`optionalAuth` and cooperates with them
 * through the `if (req.user) return next()` guard both already begin with, so
 * an already verified API credential does not enter the session path.
 *
 * The required scope is derived from the HTTP method rather than declared per
 * route. Coarse, but a route added later is gated without its author having to
 * remember this file exists — and the alternative, a per-route list, is wrong
 * precisely on the route somebody forgot to add.
 */
export function apiKeyAuth(domain: ApiKeyDomain, options: ApiKeyAuthOptions = {}): RequestHandler {
  const readPaths = options.readPaths ?? [];

  return async function apiKeyAuthHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
    if (req.user) {
      next();
      return;
    }

    // Header only. An API key is pasted into a config file by a person and sent
    // by software; it is never a browser cookie, and accepting it as one would
    // make it usable in a cross-site request.
    const token = bearerToken(req);

    // Several credentials arrive in this header and only two are ours: a
    // `vsn_live_` key and an OAuth access token. Session JWTs and, on
    // vision-service, project-scoped API tokens belong to other middleware —
    // route on shape and leave those alone.
    const isKey = looksLikeApiKey(token);
    const isOAuth = !isKey && typeof token === 'string' && looksLikeAccessToken(token);

    if (!isKey && !isOAuth) {
      next();
      return;
    }

    /**
     * Both credentials collapse to the same facts: a user, a set of scopes, and
     * a name for the log.
     *
     * An OAuth token is verified here rather than trusted because mcp-service
     * forwarded it — the audience binding still has to hold, or a token minted
     * for another resource would work against this one. Verifying it here is
     * also what applies its scopes: read as a plain session JWT it carries
     * none, `req.user.id` lands undefined, and a read-only grant would slip
     * past the gate below entirely.
     */
    const verification: Verified = isKey
      ? await verifyApiKey(token)
      : verifiedAccessToken(token as string, options.audience);

    if (!verification.ok) {
      // The client is told one thing; the log gets the real reason, which is
      // the difference between "someone is guessing" and "this expired".
      logger.warn('Credential rejected', {
        kind: isKey ? 'api_key' : 'oauth',
        rejection: verification.rejection
      });
      next(new UnauthorizedError('Invalid or expired credentials'));
      return;
    }

    // Account suspension also stops already-issued API/OAuth credentials. The
    // owner lookup is primary and uncached; a datastore outage fails closed.
    if (typeof verification.userId === 'string' && /^[a-f\d]{24}$/i.test(verification.userId)) {
      if (mongoose.connection.readyState !== 1) {
        next(new ServiceUnavailableError('Account state is unavailable'));
        return;
      }
      let account;
      try {
        account = await usersCollection().findOne(
          { _id: new mongoose.Types.ObjectId(verification.userId) },
          {
            projection: { status: 1, credentialsRevokedAt: 1, lastActiveAt: 1 },
            readPreference: 'primary',
            maxTimeMS: 3000
          }
        );
      } catch (error) {
        logger.error('Account state lookup failed', { error: errorMessage(error) });
        next(new ServiceUnavailableError('Account state is unavailable'));
        return;
      }
      const issuedAt = isKey
        ? verification.createdAt?.getTime()
        : verification.issuedAt
          ? verification.issuedAt * 1000
          : undefined;
      if (
        !account ||
        ['suspended', 'deleted'].includes(account.status ?? 'active') ||
        (account.credentialsRevokedAt &&
          (issuedAt === undefined || issuedAt <= new Date(account.credentialsRevokedAt).getTime()))
      ) {
        next(new UnauthorizedError('Account credentials are not active'));
        return;
      }
      // A key or connector token used on the account's behalf is its activity too.
      if (activityIsStale(account.lastActiveAt)) recordActivity(new mongoose.Types.ObjectId(verification.userId));
    }

    // Its scopes already keep a limited key out of other domains; saying so
    // plainly tells its owner that the limit, not a missing scope, is the reason.
    const datasetRead = Boolean(
      verification.projectId &&
      domain === 'dataset' &&
      options.projectLimitedDatasetReads &&
      (req.method === 'GET' || req.method === 'HEAD')
    );
    if (verification.projectId && !PROJECT_DOMAINS.has(domain) && !datasetRead) {
      if (options.anonymousReadsWhenProjectLimited && READ_METHODS.has(req.method)) {
        next();
        return;
      }
      next(new ForbiddenError('This key is limited to one project and cannot reach this API.'));
      return;
    }

    const isRead = READ_METHODS.has(req.method) || readPaths.some((pattern) => pattern.test(req.path));
    const required = datasetRead
      ? verification.scopes?.includes('vision:read')
        ? 'vision:read'
        : 'vision:write'
      : isRead
        ? readScope(domain)
        : writeScope(domain);

    const scopes = verification.scopes ?? [];
    if (!scopes.includes(required)) {
      logger.warn('Credential missing required scope', {
        keyId: verification.keyId,
        required,
        held: scopes
      });
      // Named precisely, because the fix is a new key rather than a retry —
      // and a caller told only "forbidden" will retry.
      next(new ForbiddenError(`This credential does not carry the "${required}" scope.`));
      return;
    }

    req.user = {
      id: verification.userId as string,
      email: verification.userEmail,
      name: verification.userName
    };
    req.apiKey = {
      keyId: verification.keyId as string,
      scopes,
      label: verification.label as string,
      required,
      ...(verification.projectId ? { projectId: verification.projectId } : {})
    };

    next();
  };
}
