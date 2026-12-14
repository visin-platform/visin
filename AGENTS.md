# AGENTS.md

Visin: a computer vision & analytics platform (datasets, training runs, results, image labeling). An
npm-workspaces monorepo:

```
apps/backend/{admin,assistant,auth,chat,dataset,file,group,label,mcp,vision}-service  Express + TypeScript + Mongoose
apps/frontend/{account,admin,auth,chat,label,landing,shell,vision}-front  React + Vite + MUI
libs/backend-core     @visin/backend-core   — shared Express middleware/app bootstrap
libs/frontend-core    @visin/frontend-core  — shared auth/API-client/React components
scripts/              repo-wide checks, release, diagrams, the `visin` oxlint plugin
tools/openapi-types   API types generated from vision-service's spec (its own TypeScript 5)
compose.yml           the whole stack, zero-config; per-service compose.yml alongside each app
```

Each workspace has its own `package.json`, `Dockerfile` and `compose.yml`, and never depends on the monorepo root
at deploy time.

## Area rules

Rules for one part of the stack live beside it, and load when you work there. Read the file before changing that area:

- every front: auth in the browser, federation, theme and colour, accessibility, data fetching, Vitest and MUI:
  [apps/frontend/CLAUDE.md](apps/frontend/CLAUDE.md)
- vision-service and vision-front: project privacy, results taxonomy, cost rates:
  [apps/backend/vision-service/CLAUDE.md](apps/backend/vision-service/CLAUDE.md)
- assistant-service (Vivi) and chat-service: the worker, the contract between them:
  [apps/backend/assistant-service/CLAUDE.md](apps/backend/assistant-service/CLAUDE.md)

The conventions a machine can check are lint rules in [scripts/oxlint-visin.mjs](scripts/oxlint-visin.mjs)
(`visin/no-color-literals`, `no-mui-alpha`, `no-theme-palette`, `no-taxonomy-literals`, `no-bare-fetch`,
`no-hand-envelope`, `no-unchecked-body`, `no-inline-query-key`, `no-hand-error-message`,
`no-hand-query-state`, `icon-button-name`, `select-name`). When a new
rule can be checked that way, add it there rather than only writing it down.

## Commands

```sh
npm install                          # one install at the root covers every workspace
npm run dev                          # all backends + frontends (dev:back / dev:front for one half)
npm run dev:app -- vision            # only what one area needs (--list); npm run dev:seed fills an empty dev database
docker compose up -d mongodb redis   # data stores for local dev
npm test --workspace=vision-service  # scope every check to one workspace (see "Before finishing a change")
npm run lint | typecheck | format    # at the root these run every workspace; test, coverage and e2e never do
npm run check:repo                   # the repo-wide CI checks, a few seconds
```

- **To see a change in the browser:** `npm run dev:app -- <area>`, then `npm run dev:seed` (it prints its logins), then
  the Playwright MCP browser at <http://localhost:3010>. Seed only a database meant for development; ask before seeding
  one that may hold real data.
- **A plan that spans sessions** goes in `todo.md` at the root (gitignored): numbered items with checkboxes, each naming
  the file, the fix and the check that proves it, highest impact first; finished items move under **Done**.

## Before finishing a change

Don't report work as done until the checks pass. `node scripts/check-plan.mjs` (`--base main` for committed
work) prints the commands for the current change, in order. The rules it applies:

- **While working:** only the tests for what you edit: `npm test --workspace=<ws> -- <pattern>`.
- **Default** (one workspace, no shared module, config or dependency): `lint`, `typecheck`, and
  `npx vitest related <files> --run` in the workspace. Coverage, build and e2e are left to CI; say so.
- **Full list** (a widely imported module, build or test config, `package.json`, federation exposes, or on request):
  `lint` (zero warnings), `typecheck`, `test:coverage` (MongoMemoryServer suites, coverage floors), `build` (what the
  Dockerfile runs), and `test:e2e` for a front with `e2e/` (`npx playwright install chromium` once).
- **A lib:** rebuild it first; the lib gets the full list. A consumer that uses what changed gets `lint`,
  `typecheck`, `test` and `build` (a behaviour change breaks tests, not types); every other consumer `typecheck` and
  `build`. Consumers' coverage and e2e are left to CI.
- **`npm run check:repo` ends every change:** lib pins, lockfiles, doc links, diagrams, OpenAPI lint, published specs,
  generated types, in a few seconds. These are separate CI jobs, so a green workspace says nothing about them. After a
  spec edit, run `npm run openapi:bundle` first.
- **One run at a time, in the foreground,** never `&` or background jobs: a test run takes up to ~5 GB, and parallel
  runs have killed this machine's editor. Say so before any coverage, build, e2e or multi-workspace run.
- **Report what ran and the results,** failures included. A step that couldn't run or was left to CI is not passed.

## Libraries, releases, CI

- Workspaces resolve the libs through `dist/`, so a lib edit is invisible to its consumers until you rebuild it.
- **Deployed images install the libs from npm.** Nothing to do by hand: `release.yml` publishes every lib that changed
  and re-pins its consumers before it builds the images, so a lib change ships in the same release as its consumers.
- **Pin lib versions exactly, never a range.** A range leaves Docker's cached `npm i` layer in place, which fails as
  `has no exported member`. `npm run release` syncs the pins, and CI's `lib-versions` job fails on drift.
- **Dependencies:** each image builds from its own directory and lockfile, so every dependency must be in that
  workspace's `package.json`. Workspace hoisting hides a missing one until the Docker build.
- **Releases:** one manual run of `release.yml`, which publishes the libs, then changelog/tag, then images.
  - It builds only services that changed since the last `v*` tag, per `scripts/release-plan.mjs`, which ignores
    tests, e2e, Markdown and lint config. The other services are re-tagged onto the new version, so every service
    exists at every version.
- **Coverage floors** sit just below current coverage. Raise them when you add coverage; never lower one to pass.
- **CI** runs checks only for the workspaces a change touches; a lib change triggers every consumer.
- **API docs:** an API change updates the service's `docs/openapi.yml` in the same change, then runs `docs:generate`
  (where the service has it), `openapi:bundle` and, for vision, `openapi:types`, in that order. Every operation needs
  a `summary`, an `operationId` and a `4XX`; one only Visin's own pages use is `x-internal`. The service's tests and
  CI's `api-docs` job fail on drift.
  - Without a spec, on purpose: admin-service, which only forwards the admin pages' calls to routes their owners
    specify; file-service, whose routes are internal or the signed addresses other services hand out; and
    mcp-service, whose contract is the MCP protocol.
- **Architecture diagrams** (`/docs/architecture`) are drawn by `scripts/architecture-diagrams.mjs` into
  landing-front's `public/architecture/`. A new service, web app or call between services updates that script in the
  same change; run `npm run diagrams` and look at the SVGs. CI fails if they differ from what the script draws.

## Architecture

### Auth

- **Where the token lives:** auth-service sets the JWT as an httpOnly `access_token` cookie on the shared parent
  domain (`COOKIE_DOMAIN`). backend-core's `authenticateToken`/`optionalAuth` read the cookie first and fall back to
  `Authorization: Bearer`.
- **The Bearer path is also used by other credentials:** user API keys and OAuth access tokens. Each has its own
  verification path.
- **Pipeline keys:** an API key can be limited to one project (`ApiKey.projectId`, only `vision:*`/`analysis:*`
  scopes). vision-service's `projectKeyAuth` runs such a request in `projectTokenContext`, so the project-limit checks
  apply; the key keeps its owner's real permissions there, groups included.
- **Checks on every request:** both middlewares check the account's id, email and `tokenVersion` against `users` on
  the primary, uncached. Required auth fails closed on a database error with a 503, never a 401 (fronts treat
  401 as signed out); optional auth continues anonymously.
- **Sessions:** every browser sign-in is a `user_sessions` document named by the JWT's `sid`; both middlewares require
  it to exist and be unexpired. Session JWTs carry `typ: 'session'` (`SESSION_TOKEN_TYPE`), which separates them from
  MCP access tokens signed with the same key, so a test fixture that hand-builds one needs `typ`, a `sid` and a
  matching unexpired `user_sessions` document. Creating and ending sessions:
  [Service specifics](#service-specifics). How fronts hold one: [fronts](apps/frontend/CLAUDE.md).

### Service-to-service

- **Internal token gates:** inter-service calls carry `X-Internal-Token`. Every new internal route needs one of two
  gates; skipping it opens the route to any logged-in user.
  - `requireInternalServiceToken`: service callers only.
  - `validateInternalServiceToken` + `allowUserOrInternalService`: a user or a service. Mount `validate*` on the
    router and `allow*` per route, after user auth.
  - Two routes use their own credential instead: file-service's `/internal/*` and group-service's
    `/api/internal/project-groups` (see [Service specifics](#service-specifics)).
- **Always `fetchWithTimeout`, never bare `fetch`** (lint: `visin/no-bare-fetch`): a stalled peer otherwise hangs the
  caller for minutes.
  - Use `TRANSFER_FETCH_TIMEOUT_MS` for calls that move file bytes.
  - An expired deadline becomes a 504 `GatewayTimeoutError`.
- **Required env vars:** each service asserts them at the top of `index.ts` with `assertRequiredEnv` (in `bootstrap.ts`
  for a service with several entry points, which all import it). A new one goes
  in that list, the service's `compose.yml` and `.env.example`. Under `NODE_ENV=production` it also refuses the
  `dev-only-…` and `<change-me>` placeholders.
- **Name a URL setting by who uses it:** `<NAME>_SERVICE_URL` is the address one container reaches another on;
  `<NAME>_PUBLIC_URL` is the address a browser or OAuth client is given. A service's own public address is
  `<NAME>_PUBLIC_URL` too, and every front's `config.keys` holds only public ones.
- **Public URLs (OAuth issuer, MCP resource, front/API URLs) come from config only.** Never fall back to a real
  domain: Visin is self-hosted, and a fallback sends another deployment's users there.
  - Examples use `example.com`, test fixtures `example.test`.

### Ownership (projects and datasets)

- **Projects and datasets have an `owner`** (`{ kind: 'user' | 'group', id }`), a `visibility` (`private` |
  `public`) and `createdBy` (attribution only). Everything else follows its project or dataset; label jobs follow
  their dataset.
- **Permissions** are backend-core `ownership`: `read` < `contribute` < `manage` < `own`. A group owner's role decides
  (member `contribute`, admin `manage`, owner `own`); `canChangeItem` lets `contribute` change only what the caller
  added. Transfers go through `canTransfer`; changes are recorded with `recordResourceEvent`.
- **Deleting is the trash:** `trashedAt`, restorable by `own` for 30 days, then a `startSweeper` purge.
- **A `deletedAt` or `trashedAt` does not by itself mean "trash".** Which resources can come back, and which are
  purged, differs; check here before adding a delete or a restore:
  - restorable and purged after 30 days: projects, datasets, papers (`trashedAt`); trainings, evaluations
    (`deletedAt`);
  - goes and comes back with its parent: epochs (deleted with their run; one deleted alone is not restorable, and is
    purged with the run);
  - hidden for good, never purged by age: benchmarks, comparisons, findings (removed with their run or project),
    conversations, assistants;
  - restorable by an owner, never purged by age: groups (`DELETE /groups/:id/permanent` removes one).
- **One-off data migrations are never in the repo:** local scripts in the gitignored `/migrations`.

### Data licences

- **Visin holds references, not other people's data.** A dataset's licence (`Dataset.license`, `credit`) and a suite's
  `dataTerms` are the publisher's declaration, shown beside the data and never checked or inferred. The listed ids and
  the `licenseSchema` live in backend-core (`licenses/`); stored as the id alone, with the name and link resolved on
  read. Fronts get the choices from `GET /api/datasets/licenses`, never a copy of the table.
- **Unstated is shown as unstated**, on cards, pages and in the MCP text. It is not "free to use", and nothing
  defaults a licence. A Hub card's licence is offered ("Declare this licence") but never copied silently.
- **`dataTerms` is not protocol.** It is not hashed, a correction makes no new version, and a new version does not
  inherit it: a licence shown for the wrong data is worse than none.

### Backend layering and errors

- **Layers:** `routes/` → `controllers/` → `services/` → `models/`.
- **Services** take values, never the request or response: a controller passes `callerOf(req)` (backend-core `Caller`:
  id, email, name and the credential to forward to a peer) and writes cookies and headers itself. Lint refuses an
  `express` import under `src/services/`.
- **Controllers:** each is a backend-core `handler({ body, query, params }, fn)`, which checks and types the request
  and sends what `fn` returns as `{ success: true, data }`; `created`, `noContent`, `respond` and `reply` say more, and
  `paginationOf` shapes a paged list. Mount it directly: a wrapper hides the schemas the OpenAPI drift test reads.
  - A reply that is not JSON (a stream, a file, a redirect) is a plain `(req, res)` function, as are the OAuth protocol
    endpoints, whose bodies are the protocol's own.
  - Lint: `visin/no-hand-envelope`, `visin/no-unchecked-body`.
- **Validation:** Zod schemas in `validation/`, given to `handler`. `parsed(schema, value)` is for what that can't
  check: a value that is not the body, query or params, or one that must wait for another check. `checked` (auth-service)
  answers with the first message alone, where people read it word for word. Controller tests send what the route would
  receive, not the parsed form.
  A route that only forwards (admin-service) has no controller input to type, and checks it with `validateRequest`.
- **Errors:** controllers throw backend-core `HttpError` subclasses (`BadRequestError`, `NotFoundError`, …), and the
  shared `errorHandler` maps them. A plain `Error` for an expected condition is reported as a 500.
  - `errorMessage(err, fallback)` for an error's words in a log line or reply (lint: `visin/no-hand-error-message`;
    the fronts use frontend-core's).
  - Middleware refuses with `next(new UnauthorizedError(…))`, not `res.status().json()` and not `throw`: a wrapper
    that calls it without awaiting would turn a throw into an unhandled rejection.
- **Test helpers** before writing new ones: Mongo integration suites run on `scripts/vitest-mongo-setup.mjs`
  (`globalSetup`); a hand-built session token follows auth-service `__tests__/helpers/sessionToken.ts`; spec checks from
  `@visin/backend-core/openapi-testing`; a fake peer per service (assistant `fakeChat.ts`, chat `mocks.ts`).
- **Startup:** `index.ts` starts listening with backend-core's `serve`, which drains requests on SIGTERM. Pass
  `onShutdown` for anything else that must finish first, like a queue worker.
  - assistant-service and chat-service have their own startup and contract rules: see
    [apps/backend/assistant-service/CLAUDE.md](apps/backend/assistant-service/CLAUDE.md).
- **Request ids:** `requestLogger` gives each request an `X-Request-Id`, which is on every log line and forwarded by
  `fetchWithTimeout`. Log through `logger` and call peers through `fetchWithTimeout`, and the id follows.
- **Metrics and traces:** `createBaseApp` serves `GET /metrics` (Prometheus) and makes a span per request, named and
  labelled by the route, never the URL. Set `SERVICE_NAME` in the service's `compose.yml` and keep `/metrics` off the
  public proxy. Spans are exported only when `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` is set; the trace id reaches log
  lines either way. `connectDb` times queries by collection and operation, never the filter; `fetchWithTimeout`
  forwards the `traceparent`. mcp-service wires these itself ([Service specifics](#service-specifics)).

### Service specifics

- **auth-service:** create sessions only through `sessionService.startSession`, a new session per sign-in, never a
  reused id. A session lasts 30 days idle, slid forward by `/auth/verify`, and at most 90 days after sign-in;
  `tokenVersion` is the revoke-everything switch.
- **file-service:** files sit on local disk, and references to them are `fileId` (`thumbnailFileId`). `/internal/*`
  takes `X-Internal-Api-Key` (`FILE_SERVICE_API_KEY`), not `X-Internal-Token`. Calls that move file bytes use
  `TRANSFER_FETCH_TIMEOUT_MS`.
- **group-service:** `/api/internal/project-groups` takes a 30-second HMAC assertion signed with `JWT_SECRET`, made by
  vision-service's `src/clients/projectGroupsClient.ts`. It is read-only; never reuse it on a route that writes.
- **mcp-service:** it declares its own `zod`, which `@modelcontextprotocol/sdk` peer-depends on; every other service
  takes `z` from backend-core. It doesn't use `createBaseApp`, so it mounts `metricsHandler`, `tracingMiddleware` and
  `metricsMiddleware` itself. Its OAuth access tokens share the session tokens' key and differ by `typ`: verify them
  only through backend-core's `verifyAccessToken`.
