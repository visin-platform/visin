import express, { Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  createBaseApp,
  errorHandler,
  createHealthCheckHandler,
  STANDARD_CORS_ALLOWED_HEADERS
} from '@visin/backend-core';
import path from 'path';
import { API_ROUTE_GROUPS } from './routes/apiRoutes';

/** Compose HTTP concerns; `index.ts` checks the environment, connects the database and listens. */
export function createApp() {
  // createBaseApp already mounts cookieParser() — req.cookies is populated
  // before this point.
  const app = createBaseApp({
    corsMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    corsAllowedHeaders: STANDARD_CORS_ALLOWED_HEADERS,
    // An origin allowlist defeats dynamic registration: the client is one nobody
    // enumerated. /oauth/authorize included — form navigations ignore CORS anyway,
    // and the consent token is what actually protects it.
    publicCorsPaths: ['/.well-known/oauth-authorization-server', '/oauth/register', '/oauth/token', '/oauth/authorize'],
    corsExposedHeaders: ['Content-Type', 'Content-Length', 'ETag', 'Cache-Control']
  });

  // Extra rate limit on the credential endpoints, on top of the general limiter.
  // Password login is guessable in a way a Google id-token is not, so it gets a
  // tighter budget than the shared one.
  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false });
  app.use('/auth/validate', loginLimiter);

  const passwordLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: true, legacyHeaders: false });
  app.use('/auth/login', passwordLimiter);
  app.use('/auth/register', passwordLimiter);
  app.use('/auth/setup', passwordLimiter);
  app.use('/auth/profile/google', passwordLimiter);

  // Serve static documentation files
  app.use('/api/docs', express.static(path.join(__dirname, '../docs')));

  // Routes: /auth, /oauth, and the OAuth metadata under /.well-known (see apiRoutes.ts)
  for (const { path: mountPath, router } of API_ROUTE_GROUPS) {
    app.use(mountPath, router);
  }

  // Documentation root redirect
  app.get('/docs', (req: Request, res: Response) => {
    res.redirect('/api/docs/index.html');
  });

  // Health check endpoint
  app.get(
    '/health',
    createHealthCheckHandler({
      serviceName: 'auth-service',
      description: 'Authentication and user management service',
      checkMongo: true
    })
  );

  // Must be mounted last, after all routes
  app.use(errorHandler);
  return app;
}
