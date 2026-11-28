import { randomBytes, timingSafeEqual } from 'node:crypto';
import { guestHash } from './guestAdmission';

/**
 * A guest's session: a signed cookie of a random nonce and the time it was issued, good for a day. What the rest of the
 * service sees is `guestHash` of it, never the cookie.
 */
export const GUEST_COOKIE = 'visin_guest';
const DAY_MS = 86400000;

const signed = (raw: string) => `${raw}.${guestHash(`cookie:${raw}`)}`;

/** The cookie value for a new session. */
export const newGuestCookie = (): string => signed(`${randomBytes(32).toString('hex')}.${Date.now()}`);

export const guestCookieOptions = () =>
  ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/assistant/guest',
    maxAge: DAY_MS
  }) as const;

/** The session a cookie value stands for, or `null` when it is missing, forged, too old or from the future. */
export function guestSessionId(value: unknown): string | null {
  if (typeof value !== 'string' || !/^[a-f\d]{64}\.\d{13}\.[a-f\d]{64}$/.test(value)) return null;
  const [nonce, issued] = value.split('.');
  const issuedAt = Number(issued);
  if (issuedAt > Date.now() + 60000 || issuedAt < Date.now() - DAY_MS) return null;
  const raw = `${nonce}.${issued}`;
  const expected = signed(raw);
  return timingSafeEqual(Buffer.from(value), Buffer.from(expected)) ? guestHash(`session:${raw}`) : null;
}
