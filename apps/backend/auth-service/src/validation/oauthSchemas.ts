import { z } from '@visin/backend-core';

/**
 * What OAuth clients and the consent form send. Fields a flow requires are optional here and checked by the service,
 * which answers each with the error the protocol names (or the message a person reads), in its own order.
 */
const field = z.string().optional();

const REDIRECT_REQUIRED = 'redirect_uris is required';

/** RFC 7591 client registration. */
export const registerClientBodySchema = z.object({
  client_name: field,
  redirect_uris: z.array(z.coerce.string(), REDIRECT_REQUIRED).min(1, REDIRECT_REQUIRED)
});

export const authorizeQuerySchema = z.object({
  client_id: field,
  redirect_uri: field,
  response_type: field,
  code_challenge: field,
  code_challenge_method: field,
  resource: field,
  scope: field,
  state: field
});
export type AuthorizeQuery = z.infer<typeof authorizeQuerySchema>;

/** The consent form, posted urlencoded. `scope` is absent, one value or several, as checkboxes post. */
export const consentDecisionBodySchema = z.object({
  decision: field,
  client_id: field,
  redirect_uri: field,
  resource: field,
  code_challenge: field,
  requested_scope: field,
  consent_token: field,
  state: field,
  scope: z.union([z.string(), z.array(z.string())]).optional()
});
export type ConsentDecision = z.infer<typeof consentDecisionBodySchema>;

export const tokenBodySchema = z.object({
  grant_type: field,
  code: field,
  redirect_uri: field,
  client_id: field,
  code_verifier: field,
  refresh_token: field
});
export type TokenRequest = z.infer<typeof tokenBodySchema>;
