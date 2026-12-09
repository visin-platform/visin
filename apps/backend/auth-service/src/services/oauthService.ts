import {
  API_KEY_SCOPES,
  BadRequestError,
  findClient,
  isRegisteredRedirect,
  issueAuthorizationCode,
  issueRefreshToken,
  logger,
  mintAccessToken,
  parseScopes,
  redeemAuthorizationCode,
  redeemRefreshToken,
  registerClient
} from '@visin/backend-core';
import type { ApiKeyScope } from '@visin/backend-core';
import { consentPage } from '../views/consentPage';
import { consentToken, consentTokenValid } from './consentToken';
import type { AuthorizeQuery, ConsentDecision, TokenRequest } from '../validation/oauthSchemas';

/**
 * OAuth 2.1 authorization server, for assistants connecting over MCP.
 *
 * Lives in auth-service because it already owns identity: the user is
 * authenticated here by the same session the web app uses, so consent is
 * something they give while signed in rather than a second set of credentials.
 */

/** The signed-in person giving or refusing consent. */
export interface Consenter {
  id: string;
  email?: string;
  name?: string;
}

/**
 * A public address this flow hands to browsers and MCP clients, from the first
 * of `names` that is set. There is deliberately no default: Visin runs on its
 * operator's domain, and a fallback to any real one would name the wrong issuer
 * in this deployment's tokens and send its users to someone else's sign-in
 * page. Unconfigured, the OAuth routes fail with the setting to fix; the rest of
 * auth-service works without them.
 */
const publicUrl = (...names: string[]): string => {
  const value = names.map((name) => process.env[name]).find(Boolean);
  if (!value) {
    throw new Error(`OAuth for MCP clients needs ${names.join(' or ')} set to a public address`);
  }
  return value.replace(/\/$/, '');
};

const issuer = (): string => publicUrl('AUTH_PUBLIC_URL');

/** The one resource this server issues tokens for. */
const mcpResource = (): string => publicUrl('MCP_PUBLIC_URL');

const authFrontUrl = (): string => publicUrl('AUTH_FRONT_URL');

/**
 * RFC 8414 metadata: how a client discovers where to send the user and where to
 * exchange the code. Served unauthenticated at the issuer's root, because it is
 * the first thing a client reads and it reveals nothing.
 */
export function serverMetadata() {
  const base = issuer();
  return {
    issuer: base,
    authorization_endpoint: `${base}/oauth/authorize`,
    token_endpoint: `${base}/oauth/token`,
    registration_endpoint: `${base}/oauth/register`,
    scopes_supported: API_KEY_SCOPES,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    // S256 only: OAuth 2.1 removes `plain`, and a public client without PKCE is
    // an intercepted code away from being impersonated.
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none'],
    authorization_response_iss_parameter_supported: true
  };
}

/**
 * RFC 7591 Dynamic Client Registration.
 *
 * Open, and deliberately so: assistants register themselves, and there is no
 * plausible flow where a person pre-provisions Claude, ChatGPT and Gemini by
 * hand. Registration grants nothing on its own — a client id only lets you ask
 * a user for consent, and the user is who decides.
 */
export async function register(clientName: string | undefined, redirectUris: string[]) {
  for (const uri of redirectUris) {
    // http is allowed only for loopback, which is how a local MCP client and
    // the inspector call back; anything else on the public internet must be
    // https, or an authorization code travels in the clear.
    const isLoopback = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(uri);
    if (!uri.startsWith('https://') && !isLoopback) {
      throw new BadRequestError(`redirect_uri must be https or loopback: ${uri}`);
    }
  }

  const client = await registerClient({ clientName: clientName || 'Unnamed client', redirectUris });
  logger.info('OAuth client registered', { clientId: client.clientId, clientName: client.clientName });

  return {
    client_id: client.clientId,
    client_name: client.clientName,
    redirect_uris: client.redirectUris,
    token_endpoint_auth_method: 'none',
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code']
  };
}

export interface AuthorizeParams {
  clientId: string;
  redirectUri: string;
  state?: string;
  scopes: ApiKeyScope[];
  resource: string;
  codeChallenge: string;
}

/**
 * Validate an authorization request before anything is shown to the user.
 *
 * Errors split in two, and the split matters. A bad `client_id` or
 * `redirect_uri` must be shown to the *user*, never redirected — bouncing to an
 * unverified URI is how an open redirect is built. Everything else is the
 * client's fault and goes back to the (now verified) redirect URI as an error.
 */
export async function validateAuthorizeRequest(query: AuthorizeQuery): Promise<AuthorizeParams> {
  const {
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: responseType,
    code_challenge: codeChallenge,
    code_challenge_method: codeChallengeMethod,
    resource,
    scope,
    state
  } = query;

  if (!clientId) throw new BadRequestError('client_id is required');
  if (!redirectUri) throw new BadRequestError('redirect_uri is required');

  const client = await findClient(clientId);
  if (!client) throw new BadRequestError('Unknown client_id');
  if (!isRegisteredRedirect(client, redirectUri)) {
    throw new BadRequestError('redirect_uri does not match the one registered for this client');
  }

  if (responseType !== 'code') throw new BadRequestError('response_type must be "code"');
  if (!codeChallenge) throw new BadRequestError('code_challenge is required');
  if (codeChallengeMethod !== 'S256') {
    throw new BadRequestError('code_challenge_method must be S256');
  }

  // RFC 8707: the token is bound to whatever is named here, so it has to be a
  // resource this server actually issues for.
  if (!resource) throw new BadRequestError('resource is required');
  if (resource.replace(/\/$/, '') !== mcpResource()) {
    throw new BadRequestError('Unknown resource');
  }

  const scopes = parseScopes(scope);
  if (scopes.length === 0) throw new BadRequestError('At least one known scope is required');

  return { clientId, redirectUri, state, scopes, resource: mcpResource(), codeChallenge };
}

/**
 * Where to send someone who has to sign in first. They are returned to the same authorization request, so there is
 * exactly one way to sign in to Visin and this is not it.
 */
export function signInUrl(requestPath: string): string {
  return `${authFrontUrl()}?redirect_uri=${encodeURIComponent(`${issuer()}${requestPath}`)}`;
}

/** The consent screen for a validated request. */
export async function consentScreen(user: Consenter, params: AuthorizeParams): Promise<string> {
  const client = await findClient(params.clientId);
  return consentPage({
    clientName: client?.clientName,
    params,
    action: `${issuer()}/oauth/authorize`,
    token: consentToken(user.id, params.clientId, params.codeChallenge),
    email: user.email ?? ''
  });
}

/**
 * What the user decided, as the address to send them back to.
 *
 * The scopes are taken from the form rather than from the original query, so
 * what is stored on the code is exactly what was on screen when they pressed
 * the button.
 */
export async function decide(user: Consenter | undefined, form: ConsentDecision): Promise<string> {
  const {
    decision,
    client_id: clientId,
    redirect_uri: redirectUri,
    resource,
    code_challenge: codeChallenge,
    requested_scope: requestedScope,
    consent_token: presentedConsentToken,
    state
  } = form;

  const client = clientId ? await findClient(clientId) : null;
  if (!client || !redirectUri || !isRegisteredRedirect(client, redirectUri)) {
    throw new BadRequestError('Unknown client or redirect_uri');
  }

  const back = new URL(redirectUri);
  if (state) back.searchParams.set('state', state);
  // RFC 9207: naming ourselves lets the client detect a mix-up attack.
  back.searchParams.set('iss', issuer());

  if (decision !== 'approve') {
    back.searchParams.set('error', 'access_denied');
    return back.toString();
  }

  if (!user || !codeChallenge || !resource) {
    back.searchParams.set('error', 'invalid_request');
    return back.toString();
  }

  // The form must be the one this server rendered for this user. A submission
  // that fails here is not a user decision, so it is refused outright rather
  // than redirected — sending an error to the client's URI would tell an
  // attacker their attempt was received.
  if (!consentTokenValid(presentedConsentToken, user.id, client.clientId, codeChallenge)) {
    logger.warn('OAuth consent rejected: bad or missing consent token', { clientId: client.clientId, userId: user.id });
    throw new BadRequestError('This consent form is not valid. Start the connection again.');
  }

  // Intersected with what was originally requested, so a tampered form cannot
  // approve a scope the client never asked for and the user never saw — the
  // checkboxes can only narrow.
  const requested = new Set(parseScopes(requestedScope));
  const ticked = ([] as string[]).concat(form.scope ?? []);
  const scopes = parseScopes(ticked.join(' ')).filter((scope) => requested.has(scope));

  if (scopes.length === 0) {
    // Approving nothing is a denial with extra steps: the connection would
    // authenticate and then be refused every call it made.
    back.searchParams.set('error', 'access_denied');
    back.searchParams.set('error_description', 'No permissions were granted');
    return back.toString();
  }

  const code = await issueAuthorizationCode({
    clientId: client.clientId,
    userId: user.id,
    userEmail: user.email ?? '',
    userName: user.name ?? '',
    redirectUri,
    scopes,
    resource: mcpResource(),
    codeChallenge
  });

  logger.info('OAuth authorization granted', { clientId: client.clientId, userId: user.id, scopes });

  back.searchParams.set('code', code);
  return back.toString();
}

/** An OAuth error, by the protocol's own code: clients parse it, and `invalid_grant` tells one to start again. */
export interface TokenError {
  error: string;
  error_description: string;
}

const refuse = (error: string, description: string): TokenError => ({ error, error_description: description });

const clientNameOf = async (clientId: string): Promise<string> =>
  (await findClient(clientId))?.clientName ?? 'A connected app';

async function exchangeCode(request: TokenRequest, clientId: string) {
  const { code, redirect_uri: redirectUri, code_verifier: codeVerifier } = request;
  if (!code || !redirectUri || !codeVerifier) {
    return refuse('invalid_request', 'code, redirect_uri and code_verifier are required');
  }

  const result = await redeemAuthorizationCode(code, clientId, redirectUri, codeVerifier);
  if (!result.ok || !result.code) {
    logger.warn('OAuth code exchange rejected', { rejection: result.rejection, clientId });
    return refuse('invalid_grant', 'The authorization code is not valid');
  }

  const granted = result.code;
  // The client's name is resolved once here and carried on the token: nothing
  // downstream can turn a client id into a name, and `jti` rotates hourly.
  const clientName = await clientNameOf(clientId);

  const minted = mintAccessToken({
    userId: granted.userId,
    email: granted.userEmail,
    name: granted.userName,
    resource: granted.resource,
    issuer: issuer(),
    scopes: granted.scopes,
    clientId,
    clientName
  });

  const refresh = await issueRefreshToken({
    clientId,
    userId: granted.userId,
    scopes: granted.scopes,
    resource: granted.resource
  });

  return {
    access_token: minted.accessToken,
    token_type: 'Bearer',
    expires_in: minted.expiresIn,
    scope: minted.scope,
    refresh_token: refresh.token
  };
}

async function exchangeRefreshToken(refreshToken: string | undefined, clientId: string) {
  if (!refreshToken) return refuse('invalid_request', 'refresh_token is required');

  const result = await redeemRefreshToken(refreshToken, clientId);
  if (!result.ok || !result.userId) {
    if (result.reused) {
      logger.warn('Refresh token reuse detected', { clientId });
    }
    return refuse('invalid_grant', 'The refresh token is not valid');
  }

  const minted = mintAccessToken({
    userId: result.userId,
    // The identity snapshot lives on the code, not the refresh token; the
    // access token only needs these for display, and the id is what
    // authorizes anything.
    email: '',
    name: '',
    resource: result.resource as string,
    issuer: issuer(),
    scopes: result.scopes ?? [],
    clientId,
    clientName: await clientNameOf(clientId)
  });

  return {
    access_token: minted.accessToken,
    token_type: 'Bearer',
    expires_in: minted.expiresIn,
    scope: minted.scope,
    // Rotated: the token just presented is dead, and the client must store
    // this one or its next refresh will read as a reuse.
    refresh_token: result.rotatedToken
  };
}

/** The token endpoint: authorization codes and refresh tokens both land here. */
export async function exchangeToken(request: TokenRequest) {
  const { grant_type: grantType, client_id: clientId, refresh_token: refreshToken } = request;
  if (!clientId) return refuse('invalid_client', 'client_id is required');
  if (grantType === 'authorization_code') return exchangeCode(request, clientId);
  if (grantType === 'refresh_token') return exchangeRefreshToken(refreshToken, clientId);
  return refuse('unsupported_grant_type', `Unsupported grant_type: ${grantType}`);
}
