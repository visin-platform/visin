import { escapeHtml } from '@visin/backend-core';
import type { ApiKeyScope } from '@visin/backend-core';

/**
 * What a scope means, in the terms someone approving it would think in.
 *
 * Phrased per scope rather than assembled from "Read"/"Change" plus an area
 * name: `analysis:write` came out as "Change analysis", which reads as editing
 * existing notes when it means writing new ones. A consent screen is the one
 * place the wording has to be right, since it is what the person is agreeing to.
 *
 * Typed against `ApiKeyScope`, so adding a scope to backend-core and forgetting
 * to phrase it here is a compile error rather than a blank line on the screen.
 * That is why there is no runtime fallback: `parseScopes` has already dropped
 * anything undefined by the time a scope reaches here, so a fallback could only
 * ever be dead code.
 */
const SCOPE_LABELS: Record<ApiKeyScope, string> = {
  'vision:read': 'Read your projects and training runs',
  'vision:write': 'Create projects, and rename or retag runs',
  'dataset:read': 'Read your datasets',
  'dataset:write': 'Change your datasets',
  'label:read': 'Read your labelling jobs',
  'label:write': 'Change your labelling jobs',
  'analysis:read': 'Read analysis recorded about your work',
  'analysis:write': 'Record analysis on your projects'
};

interface ConsentPage {
  clientName?: string;
  params: {
    clientId: string;
    redirectUri: string;
    resource: string;
    codeChallenge: string;
    state?: string;
    scopes: ApiKeyScope[];
  };
  /** Where the form posts. */
  action: string;
  /** Binds the form to this person and request (`consentToken`). */
  token: string;
  email: string;
}

/**
 * The consent screen. Server-rendered, because a consent screen must come from the
 * authorization server itself — a page the client could influence is not consent.
 *
 * Each requested scope is a checkbox rather than a fixed list: the client says
 * what it would like, and the person approving decides what it gets. The decision
 * takes the scopes from this form, so unticking one is a real narrowing rather
 * than a cosmetic choice.
 */
export const consentPage = ({ clientName, params, action, token, email }: ConsentPage): string =>
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Connect to Visin</title>
<style>
  body{font-family:system-ui,sans-serif;background:#f6f6f7;margin:0;padding:clamp(.75rem,4vw,2rem);overflow-wrap:anywhere;color:#1a1a1a}
  .card{max-width:26rem;margin:2rem auto;background:#fff;border-radius:12px;padding:1.75rem;
        box-shadow:0 1px 3px rgba(0,0,0,.1)}
  h1{font-size:1.25rem;margin:0 0 .25rem}
  p.sub{color:#666;margin:0 0 1.25rem;font-size:.9rem}
  .scopes{margin:0 0 1.25rem;padding:0;border:0;min-inline-size:0}
  legend{font-weight:600;margin-bottom:.5rem}
  :focus-visible{outline:2px solid #16335e;outline-offset:3px}
  .scope{display:flex;align-items:center;gap:.55rem;padding:.55rem .75rem;background:#f2f7ff;
         border:1px solid #e3ecf9;border-radius:8px;margin-bottom:.4rem;font-size:.9rem}
  .scope input{margin:0}
  .row{display:flex;flex-wrap:wrap;gap:.6rem}
  button{flex:1;padding:.7rem;border-radius:8px;border:0;font-size:.95rem;cursor:pointer}
  .approve{background:#165bb9;color:#fff}
  .deny{background:#eee;color:#333}
  .who{font-size:.8rem;color:#555;margin-top:1rem;text-align:center}
  .note{font-size:.8rem;color:#555;margin:0 0 1.25rem}
</style></head><body>
<main class="card">
  <h1>Connect ${escapeHtml(clientName ?? 'an application')}</h1>
  <p class="sub">It is asking to act on your Visin account. Untick anything you would rather it could not do.</p>
  <form method="POST" action="${escapeHtml(action)}">
    <fieldset class="scopes">
      <legend>Requested permissions</legend>
      ${params.scopes
        .map(
          (scope) => `<label class="scope">
        <input type="checkbox" name="scope" value="${escapeHtml(scope)}" checked>
        <span>${escapeHtml(SCOPE_LABELS[scope])}</span>
      </label>`
        )
        .join('')}
    </fieldset>
    <p class="note">It can only reach what you can already see. Private projects belonging to
    other people stay invisible to it.</p>
    <input type="hidden" name="client_id" value="${escapeHtml(params.clientId)}">
    <input type="hidden" name="redirect_uri" value="${escapeHtml(params.redirectUri)}">
    <input type="hidden" name="resource" value="${escapeHtml(params.resource)}">
    <input type="hidden" name="code_challenge" value="${escapeHtml(params.codeChallenge)}">
    <input type="hidden" name="requested_scope" value="${escapeHtml(params.scopes.join(' '))}">
    <input type="hidden" name="state" value="${escapeHtml(params.state ?? '')}">
    <input type="hidden" name="consent_token" value="${token}">
    <div class="row">
      <button type="submit" name="decision" value="deny" class="deny">Cancel</button>
      <button type="submit" name="decision" value="approve" class="approve">Connect</button>
    </div>
  </form>
  <p class="who">Signed in as ${escapeHtml(email)}</p>
</main></body></html>`;
