import {
  ConflictError,
  ForbiddenError,
  handler,
  NotFoundError,
  UnauthorizedError,
  logger,
  reply
} from '@visin/backend-core';
import {
  invalidateUserTokensBodySchema,
  loginBodySchema,
  registerBodySchema,
  searchUsersQuerySchema,
  setupBodySchema,
  validateTokenBodySchema
} from '../validation/authSchemas';
import { verifyGoogleToken } from '../services/googleAuthService';
import { signInWithGoogle } from '../services/googleSignInService';
import { verifyPassword } from '../services/passwordService';
import { revokeOtherSessions, revokeSession } from '../services/sessionService';
import { clearSessionCookie, renew, signIn } from './sessionCookie';
import {
  bumpTokenVersion,
  createPasswordAccount,
  emailInUse,
  findForPasswordLogin,
  markSignedIn,
  newestAccounts,
  recordGoogleSignIn,
  searchAccounts
} from '../services/accountService';
import { ensureHandle } from '../services/handleService';
import { assertRegistrationOpen, createFirstUser, needsSetup } from '../services/bootstrapService';

/**
 * Lets the sign-in page decide what to show before asking for credentials: a
 * fresh deployment has no users and no way to create one, so the first visitor
 * is offered the setup form instead of a login that could never succeed.
 */
export const getSetupStatus = handler({}, async ({ res }) => {
  reply(res, { needsSetup: await needsSetup(), googleEnabled: Boolean(process.env.GOOGLE_CLIENT_ID) });
});

/**
 * The indexed user insert is the atomic bootstrap claim. If issuing the session
 * fails after that commit, the new owner recovers through ordinary password login.
 */
export const setupFirstUser = handler({ body: setupBodySchema }, async ({ body, req, res }) => {
  const dbUser = await createFirstUser(body);
  await ensureHandle(dbUser);

  logger.info('First user created via setup', { email: dbUser.email });

  const { payload, token } = await signIn(req, res, dbUser, 'password');
  reply(res, { user: payload, token }, 201);
});

/**
 * Self-registration, which signs the new account straight in. There is no
 * approval step: what a user can actually reach is decided by group
 * membership and by whether a project is public, so an account with no groups
 * sees only public work and gates nothing behind an administrator's inbox.
 */
export const register = handler({ body: registerBodySchema }, async ({ body, req, res }) => {
  await assertRegistrationOpen();
  const { email, password, firstName, lastName } = body;

  if (await emailInUse(email)) {
    throw new ConflictError('An account with that email already exists');
  }

  const dbUser = await createPasswordAccount({ email, password, firstName, lastName });
  await ensureHandle(dbUser);

  logger.info('User registered', { email });

  const { payload, token } = await signIn(req, res, dbUser, 'password');
  reply(res, { user: payload, token }, 201);
});

export const login = handler({ body: loginBodySchema }, async ({ body, req, res }) => {
  const { email, password } = body;

  // passwordHash is select:false on the schema, so it has to be asked for.
  const dbUser = await findForPasswordLogin(email);

  // One message for "no such user" and "wrong password", so the response can't
  // be used to enumerate which emails have accounts.
  const matches = dbUser ? await verifyPassword(password, dbUser.passwordHash) : false;
  if (!dbUser || !matches) {
    throw new UnauthorizedError('Incorrect email or password');
  }

  await markSignedIn(dbUser._id);

  const { payload, token } = await signIn(req, res, dbUser, 'password');
  reply(res, { user: payload, token });
});

export const validateToken = handler({ body: validateTokenBodySchema }, async ({ body, req, res }) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new ForbiddenError('Google sign-in is not configured on this instance');
  }

  const { idToken } = body;

  let googleUser;
  try {
    googleUser = await verifyGoogleToken(idToken);
  } catch {
    throw new UnauthorizedError('Invalid Google token');
  }
  if (!googleUser) {
    throw new UnauthorizedError('Invalid Google token');
  }

  if (typeof googleUser.sub !== 'string' || !googleUser.sub) {
    throw new UnauthorizedError('Subject not present in Google token');
  }

  // An email match alone never enters an existing account: see signInWithGoogle.
  const dbUser = await signInWithGoogle(googleUser);

  await recordGoogleSignIn(dbUser, googleUser);
  await ensureHandle(dbUser);

  const { payload, token } = await signIn(req, res, dbUser, 'google', {
    name: googleUser.name || '',
    picture: googleUser.picture
  });

  reply(res, { user: payload, token });
});

/** Signing out ends this browser's session outright, not just its cookie. */
export const logout = handler({}, async ({ req, res }) => {
  if (req.user?.sid) {
    await revokeSession(req.user.id, req.user.sid);
  }
  clearSessionCookie(res);
  reply(res, { message: 'Logged out successfully' });
});

/**
 * Accounts for group-service's "Add member" search: one word finds an email
 * with it anywhere before the "@" ("mauro" finds bellonemauro@…; never a whole
 * domain), or a first or last name with a word starting with it; several words
 * ("Mari Tamm") find the names that have them all. Internal only:
 * group-service decides who may search, drops people already in the group, and
 * masks the emails it shows.
 */
export const searchUsers = handler({ query: searchUsersQuerySchema }, async ({ query }) => {
  const users = await searchAccounts(query.q, query.limit);
  return users.map((user) => ({
    id: user._id.toString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName
  }));
});

export const invalidateUserTokens = handler({ body: invalidateUserTokensBodySchema }, async ({ body, res }) => {
  const { email } = body;

  // Increment token version to invalidate all existing tokens for this user
  const user = await bumpTokenVersion(email);

  if (!user) {
    throw new NotFoundError('User not found');
  }
  // The version bump already refuses every token; deleting the sessions too
  // keeps them out of the user's list of signed-in devices.
  await revokeOtherSessions(user._id.toString());

  logger.info('Invalidated tokens for user', { email, newTokenVersion: user.tokenVersion });

  reply(res, { message: 'User tokens invalidated successfully', newTokenVersion: user.tokenVersion });
});

/**
 * The session check every front runs on load (and when a backgrounded app comes
 * back). Also what keeps a session alive: it slides the idle expiry and
 * re-signs the token with fresh group roles.
 */
export const verifyAuth = handler({}, async ({ req, res }) => {
  if (!req.user?.email) {
    throw new UnauthorizedError('No authenticated user');
  }
  const { payload, token } = await renew(req, res);
  reply(res, { authenticated: true, user: payload, token });
});

/** The same renewal as verify, for callers that asked for it by this name. */
export const refreshToken = handler({}, async ({ req, res }) => {
  if (!req.user?.email) {
    throw new UnauthorizedError('No authenticated user');
  }
  const { payload, token } = await renew(req, res);
  reply(res, { token, groupRoles: payload.groupRoles });
});

// Admin utility: list users
export const listUsers = handler({}, async ({ res }) => {
  reply(res, { users: await newestAccounts(200) });
});
