import { createApiClient, ApiError } from '../apiClient';
import { logError } from '../logError';

/**
 * Fields observed across the auth-service endpoints frontends call:
 * `/auth/verify` always returns `groupRoles` (JWT-derived); `/auth/profile`
 * returns `firstName`/`lastName` (DB-derived) but not `groupRoles`. Optional
 * fields reflect which endpoint populated the result, not that the field
 * is unreliable.
 */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  /**
   * Distinct roles ('owner' | 'admin' | 'member') the user holds across their
   * groups — what admin-only UI gates on. The token carries no group ids;
   * anything needing the groups themselves calls group-service.
   */
  groupRoles?: string[];
  /**
   * Whether the account has a password set. False for one created through
   * Google, which can set one from account settings. Only `/auth/profile`
   * reports it.
   */
  hasPassword?: boolean;
  /** The address of the public page, `/u/{handle}`. Only `/auth/profile` reports it, with the next three. */
  handle?: string;
  bio?: string;
  links?: string[];
  /** False hides the public page and the name shown on what the account owns. */
  profilePublic?: boolean;
  /** Whether the public page lists what the account has been doing. */
  showActivity?: boolean;
}

export interface AuthCheckResult {
  authenticated: boolean;
  user: AuthUser | null;
  /**
   * True when the check never got an answer (network down, server error), as
   * opposed to the server saying "not logged in". `authenticated` is false
   * either way; this is what lets a caller keep a session it already has.
   */
  failed?: boolean;
}

export interface AuthServiceOptions {
  /** Base URL of auth-service, e.g. `() => getGlobalConfig().AUTH_SERVICE_URL`. */
  authServiceUrl: () => string;
  /** Base URL of the auth-front login page, e.g. `() => getGlobalConfig().AUTH_FRONT_URL`. */
  authFrontUrl: () => string;
}

/**
 * Session-management logic shared by every Visin frontend: `/auth/verify` +
 * `/auth/profile` checks, logout, and the redirect to auth-front's login
 * page. Auth rides the shared `access_token` httpOnly cookie (see
 * `createApiClient`) rather than a token this service has to store itself.
 * Each app previously hand-rolled this
 * (`account-front/services/authService.ts`, `vision-front/contexts/AuthContext.tsx`)
 * with near-identical but subtly diverging logic; wrap the result in
 * `createAuthContext` for a React Context/hook, or use it directly for a
 * plain-object service.
 */
export function createAuthService({ authServiceUrl, authFrontUrl }: AuthServiceOptions) {
  const client = createApiClient({ baseUrl: authServiceUrl });

  // Shared by concurrent callers (e.g. React StrictMode's double effect-invoke
  // in development, or multiple components independently checking auth on
  // first mount) so they trigger one /auth/verify request, not one each.
  // Cleared once it settles, so the next distinct check gets a fresh request.
  let inFlightCheck: Promise<AuthCheckResult> | null = null;

  function checkAuth(): Promise<AuthCheckResult> {
    if (inFlightCheck) {
      return inFlightCheck;
    }

    inFlightCheck = (async () => {
      try {
        const data = await client.get<{ success: boolean; authenticated: boolean; user?: AuthUser }>(
          '/auth/verify',
          { skipAuthRedirect: true }
        );

        if (data.success) {
          return { authenticated: data.authenticated, user: data.user ?? null };
        }
        return { authenticated: false, user: null };
      } catch (error) {
        // A 401 here just means "not logged in" — the normal state for an
        // anonymous visitor, not a bug worth an error-level log.
        if (!(error instanceof ApiError && error.status === 401)) {
          logError('Auth check failed:', error);
          return { authenticated: false, user: null, failed: true };
        }
        return { authenticated: false, user: null };
      } finally {
        inFlightCheck = null;
      }
    })();

    return inFlightCheck;
  }

  async function getCurrentUser(): Promise<AuthUser | null> {
    const result = await checkAuth();
    return result.user;
  }

  async function getProfile(): Promise<AuthUser | null> {
    try {
      const data = await client.get<{ success: boolean; user?: AuthUser }>('/auth/profile');
      return data.success ? (data.user ?? null) : null;
    } catch (error) {
      logError('Get profile failed:', error);
      return null;
    }
  }

  async function isAuthenticated(): Promise<boolean> {
    const result = await checkAuth();
    return result.authenticated;
  }

  async function logout(): Promise<boolean> {
    try {
      const data = await client.post<{ success: boolean }>('/auth/logout');
      return data.success;
    } catch (error) {
      logError('Logout failed:', error);
      return false;
    }
  }

  /** `register` opens auth-front on its sign-up form rather than the sign-in one. */
  function redirectToLogin(returnUrl?: string, options: { mode?: 'register' } = {}): void {
    const loginUrl = authFrontUrl();
    if (!loginUrl) {
      // With no auth-front address the target would be `?redirect_uri=…` on this
      // same page: it reloads, finds no session, redirects again, forever. Say
      // what is missing and stay put instead.
      logError('Cannot redirect to sign-in: the auth-front URL (AUTH_FRONT_URL) is not configured.');
      return;
    }
    const currentUrl = returnUrl || window.location.href;
    const mode = options.mode ? `&mode=${options.mode}` : '';
    window.location.href = `${loginUrl}?redirect_uri=${encodeURIComponent(currentUrl)}${mode}`;
  }

  return { checkAuth, getCurrentUser, getProfile, isAuthenticated, logout, redirectToLogin };
}

export type AuthService = ReturnType<typeof createAuthService>;
