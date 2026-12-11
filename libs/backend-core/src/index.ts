// @visin/backend-core - Shared backend functionality for Visin services

// Types
export type { UserPayload } from './types/auth';

// Browser sessions: the collection auth-service writes and every service checks
export { USER_SESSIONS_COLLECTION, SESSION_TOKEN_TYPE, hasSessionTokenType } from './auth/session';

// Config
export { requireEnv, assertRequiredEnv } from './config/env';
export { appVersion } from './config/version';

// Errors
export {
  HttpError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  TooManyRequestsError,
  BadGatewayError,
  GatewayTimeoutError,
  ServiceUnavailableError
} from './errors/HttpError';
export { errorMessage } from './errors/errorMessage';

// The token of an `Authorization: Bearer` header, however its scheme is written
export { bearerToken } from './auth/bearer';

// Text a person typed, taken literally in a pattern
export { escapeRegex } from './text/escapeRegex';
export { splitCsvLine } from './text/csv';

// PNG masks and maps
export {
  MAX_PNG_PIXELS,
  readPngSize,
  decodePng,
  encodeGrayscalePng,
  encodePalettePng,
  encodeRgbPng
} from './formats/png';
export type { DecodedPng, DecodePngOptions } from './formats/png';
export { ZIP_LIMITS, openZip, zipBuffer, ZipWriter } from './formats/zip';
export type { ZipArchive, ZipEntry } from './formats/zip';

// Who is asking, for services that never see the request
export { callerOf, actorName } from './auth/caller';
export type { Caller } from './auth/caller';

// Shared-secret comparison, constant-time and safe on any header value
export { sharedSecretMatches } from './auth/sharedSecret';

// HTTP client
export { fetchWithTimeout, DEFAULT_FETCH_TIMEOUT_MS, TRANSFER_FETCH_TIMEOUT_MS } from './http/fetchWithTimeout';
export type { FetchWithTimeoutInit } from './http/fetchWithTimeout';
export { sendStoredFile, storedFileTag } from './http/sendStoredFile';
export type { StoredFile } from './http/sendStoredFile';
export { appLink, escapeHtml, excerpt, shellFrontUrl, renderSharePage, sendSharePage } from './http/sharePage';
export type { SharePage } from './http/sharePage';

// Collections more than one service reads
export { usersCollection, groupsCollection, assistantsCollection } from './db/sharedCollections';
export type { SharedUserDoc, SharedGroupDoc, SharedAssistantDoc } from './db/sharedCollections';

// Clients for other Visin services
export { createGroupServiceClient, groupServiceUrl } from './clients/groupService';
export type { GroupRole, GroupMembership, MyGroup, GroupServiceClient } from './clients/groupService';
export { fileServiceUrl, fileServiceAuthHeaders, createFileServiceClient } from './clients/fileService';
export type { FileServiceClient, UploadUrlOptions, StreamOptions } from './clients/fileService';
export { HF_COMMIT_PATTERN, HF_REPO_PATTERN, HF_NAMESPACE_PATTERN } from './huggingFace/ids';
export { createOwnerIdentityLookup } from './clients/ownerIdentity';
export type { OwnerIdentity, OwnerIdentityLookup } from './clients/ownerIdentity';

// Profile pages: the links a person or a group lists, and the picture they upload
export { expandLink, profileLinksSchema, MAX_PROFILE_LINKS, SHORTHAND_NAMES } from './profile/socialLinks';
export type { ExpandedLink } from './profile/socialLinks';
export { sniffAvatarType, checkAvatar, avatarUrl, MAX_AVATAR_BYTES } from './profile/avatar';
export type { AvatarType } from './profile/avatar';
export {
  HANDLE_PATTERN,
  RESERVED_HANDLES,
  isValidHandle,
  directoryQuerySchema,
  handleParamsSchema
} from './profile/handle';

// Logging
export { logger } from './logging/logger';
export { currentRequestId, REQUEST_ID_HEADER } from './logging/requestContext';

// Middleware
export { authenticateToken, optionalAuth } from './middleware/authMiddleware';
export {
  requireInternalServiceToken,
  validateInternalServiceToken,
  allowUserOrInternalService
} from './middleware/internalServiceAuth';
export type { InternalServiceRequest } from './middleware/internalServiceAuth';
export { errorHandler, asyncHandler } from './middleware/errorHandler';
export { securityHeaders, createRateLimiter, standardRateLimiter, strictRateLimiter } from './middleware/security';
export { requestLogger } from './middleware/requestLogger';

// Observability: Prometheus metrics, OpenTelemetry traces, and the driver's query timings
export {
  metricsHandler,
  metricsMiddleware,
  routeLabel,
  httpRequestsTotal,
  httpRequestDuration,
  activeConnections,
  databaseQueriesTotal,
  databaseQueryDuration,
  register as metricsRegistry
} from './metrics';
export { initTracer, getTracer, tracingMiddleware, traceHeaders, sampleRatio } from './tracing';
export { observeCommands } from './db/commandMonitoring';
export { validateRequest } from './middleware/validate';
export type { RequestSchemas, ValidateRequestHandler } from './middleware/validate';

// Reading a request by hand, where a route does not use `validateRequest`
export { objectIdSchema, parsed, paramId } from './validation/parse';

// Re-exported so services can author zod schemas without their own direct
// dependency on zod — one version, declared once, in this package.
export { z } from 'zod';

// API keys — the credential a non-browser client (an MCP server, a script)
// acts as a user with, optionally limited to one project.
export { ApiKey } from './apiKeys/ApiKey';
export type { IApiKey } from './apiKeys/ApiKey';
export {
  generateKey,
  parseKey,
  looksLikeApiKey,
  secretMatches,
  displayPrefix,
  sha256,
  encryptSecret,
  decryptSecret,
  isEncryptionConfigured,
  resetEncryptionKeyCache
} from './apiKeys/crypto';
export type { GeneratedKey, ParsedKey, SealedSecret } from './apiKeys/crypto';
export { createApiKey, listApiKeys, revealApiKey, revokeApiKey, deleteApiKey, verifyApiKey } from './apiKeys/service';
export type { CreateApiKeyInput, CreatedApiKey } from './apiKeys/service';
export { apiKeyAuth } from './apiKeys/middleware';
export { ACTIVITY_STALE_MS, activityIsStale, recordActivity } from './activity/lastActive';
export type { ApiKeyContext, ApiKeyAuthOptions } from './apiKeys/middleware';
export {
  API_KEY_SCOPES,
  PROJECT_KEY_SCOPES,
  isApiKeyScope,
  isProjectKeyScope,
  readScope,
  writeScope
} from './apiKeys/types';
export type { ApiKeyScope, ApiKeyDomain, ApiKeySummary, ApiKeyRejection, ApiKeyVerification } from './apiKeys/types';

// OAuth 2.1 — the flow that lets an assistant connect over MCP without a
// long-lived key. Access tokens are short JWTs; revocation acts on the refresh
// token, which is the half that persists.
export { OAuthClient, AuthorizationCode, OAuthGrant, RefreshToken } from './oauth/models';
export type { IOAuthClient, IAuthorizationCode, IOAuthGrant, IRefreshToken } from './oauth/models';
export {
  registerClient,
  findClient,
  isRegisteredRedirect,
  issueAuthorizationCode,
  redeemAuthorizationCode,
  issueRefreshToken,
  redeemRefreshToken,
  revokeRefreshTokensForUser,
  listConnections
} from './oauth/service';
export type {
  RegisterClientInput,
  RegisteredClient,
  IssueCodeInput,
  CodeRejection,
  CodeRedemption,
  RefreshRedemption,
  Connection
} from './oauth/service';
export {
  mintAccessToken,
  verifyAccessToken,
  parseScopes,
  isAccessTokenClaims,
  looksLikeAccessToken,
  ACCESS_TOKEN_TYPE
} from './oauth/tokens';
export type {
  AccessTokenClaims,
  MintAccessTokenInput,
  MintedAccessToken,
  AccessTokenVerification
} from './oauth/tokens';

// Audit trail — what an assistant called, and what the answer cost. A tool
// result is re-sent on every later turn, so its size is worth a row.
export { AuditEvent } from './audit/AuditEvent';
export type { IAuditEvent, ToolCall, ActorKind } from './audit/AuditEvent';
export { recordToolCall, listToolCalls, summariseToolUsage } from './audit/service';
export { ResourceEvent, RESOURCE_EVENT_ACTIONS } from './audit/ResourceEvent';
export type { IResourceEvent, ResourceEventAction } from './audit/ResourceEvent';
export { recordResourceEvent, listResourceEvents } from './audit/resourceEvents';
export type { RecordResourceEventInput } from './audit/resourceEvents';
export * from './ownership';
export { startSweeper } from './sweeper/sweeper';
export type { Sweeper, SweeperOptions } from './sweeper/sweeper';
export type { RecordToolCallInput, ToolCallRow, ToolUsage } from './audit/service';

// Database
export { connectDb } from './db/connectDb';
export type { ConnectDbOptions } from './db/connectDb';

// App factory
export { createBaseApp, STANDARD_CORS_ALLOWED_HEADERS } from './app/createBaseApp';
export type { CreateBaseAppOptions } from './app/createBaseApp';
export { serve } from './app/serve';
export type { ServeOptions } from './app/serve';

// Health check
export { createHealthCheckHandler } from './health/createHealthCheckHandler';
export type { CreateHealthCheckHandlerOptions } from './health/createHealthCheckHandler';

export { getUploadPolicy } from './uploads/policy';
export type { UploadPolicy, UploadFormat, UploadKind } from './uploads/policy';

// Licences the data behind a dataset or a suite is declared to carry
export {
  LICENSES,
  KNOWN_LICENSE_IDS,
  OTHER_LICENSE,
  licenseSchema,
  licenseView,
  licenseChoices
} from './licenses/licenses';
export type { DeclaredLicense, KnownLicenseId, LicenseInfo, LicenseView } from './licenses/licenses';
export { ok, reply, routeParam } from './http/respond';
export { handler, respond, created, noContent, paginationOf } from './http/handler';
export type { Handler, HandlerInput, HandlerResponse, HandlerSchemas, Pagination } from './http/handler';
