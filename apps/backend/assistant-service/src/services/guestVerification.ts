import { ForbiddenError, ServiceUnavailableError, fetchWithTimeout } from '@visin/backend-core';

/** Checks a Cloudflare Turnstile token with Cloudflare, for the page it was solved on. */
export async function verifyChallenge(token: string, hostname: string): Promise<void> {
  const response = await fetchWithTimeout('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }),
    serviceName: 'Turnstile'
  });
  // A reply that is not a verdict is Turnstile failing, not the visitor: say so rather than blame them, or a 500.
  const result = response.ok
    ? ((await response.json().catch(() => null)) as { success?: boolean; hostname?: string; action?: string } | null)
    : null;
  if (!result) throw new ServiceUnavailableError('Guest verification is unavailable right now; try again shortly');
  if (!result.success || result.hostname !== hostname || result.action !== 'vivi-guest')
    throw new ForbiddenError('Complete the guest verification again');
}
