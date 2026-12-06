# Fronts

Rules for every web app under `apps/frontend/` and for `libs/frontend-core`. The repo-wide rules are in
[AGENTS.md](../../AGENTS.md).

### Auth

- **Fronts never touch the JWT.** auth-service keeps it in an httpOnly cookie; `createApiClient` sends
  `credentials: 'include'`. There is no `localStorage` token, so don't add one.
- **Auth components are factories:** `createProtectedRoute(useAuth)` and `createLoginRedirect(useAuth,
{ redirectTo })`. Each front has its own auth context, and a context imported inside the lib would always be
  empty.
- **Resume re-check:** `AuthProvider` re-verifies when a backgrounded app returns after an hour. A check that fails
  to reach the server keeps the session. 401 means signed out; a 503 from auth is a server problem, not a sign-out.

### Tests

Each front's `src/test/` holds its setup and render helpers (`renderWithClient`, `renderWithProviders`,
`QueryWrapper`, fixtures); use them rather than wrapping providers by hand.

Vitest pre-bundles MUI and Emotion (`deps.optimizer.client` in each front's config), so a test can't `vi.mock` those
packages; mock your own module that wraps them instead.

### shell-front (module federation)

- **Structure:** vision-, label- and account-front run standalone and also as remotes of `shell-front`.
  - The shell owns the router, the one `AppLayout`, and the routes `/`, `/login`, `/image-labeling/*`.
  - Every other path goes to the app named in `shell-front/src/apps.ts`, which renders its
    `src/federation/RemoteApp.tsx` (no router, no layout).
- **Paths are one namespace.** A new top-level route in a remote must not overlap another app's and must be added
  to `apps.ts`.
- **Singletons (React, router, Emotion, React Query…) are declared once** in `VISIN_FEDERATION_SHARED`
  (`@visin/frontend-core/federation`), never in one app's config.
- **Remote code runs on the shell's origin.** Remotes load `config.json` through `import.meta.url` and import assets
  instead of using `/public` paths.
- **Remote URLs are runtime config** (the shell's `config.json`). An unreachable remote shows a retry panel.
- **The shell is the installable PWA.** `public/sw.js` caches no app code (a cached host would run against newly
  deployed remotes) and only serves `offline.html`. Don't add precaching.
- **Tests:** the federation plugin is off under Vitest.

### Theme and colour (fronts)

- **One theme, light and dark:** `VisinThemeProvider` (`@visin/frontend-core`) in each front's `ConfigProvider`.
  Colours are CSS variables switched by `data-color-scheme` on `<html>`, so the shell's switch restyles its remotes.
  - The choice is kept under `visin-mode`. Each front's `index.html` reads it in a pre-paint script that sets the
    attribute and `theme-color`; a new front needs the same script, or dark pages flash white.
  - landing-front is light only, by design.
- **No colour literals:** lint (`visin/no-color-literals`) fails on hex, `rgb()` and `hsl()` outside tests.
  - In `sx`: palette paths (`'text.secondary'`) and tokens (`ink`, `surface`, `glass`, `chrome`, `onImage`).
  - In JS: `livePalette(theme)`, never `theme.palette`, which holds the light values in both schemes
    (`visin/no-theme-palette`). Mix with `theme.alpha` or `tint`, never MUI's `alpha()`, which cannot parse a
    variable (`visin/no-mui-alpha`).
  - A new token needs values for both schemes; `theme/theme.test.ts` fails any text colour under WCAG AA.
- **Glass only on chrome and floating surfaces** (rail, bars, menus, popovers). Tables, lists, charts and dialogs
  stay solid.
- **Charts:** series colours from `useChartColors()`, in slot order (training slot 1, validation slot 2); `adapt()`
  for a stored class colour.
  - One unit per chart, never two y-axes.
  - A reading an epoch did not report is `null` (a gap), never `0`.
  - Past eight lines, `withDistinctDashes` + `dashedSeriesSx` (vision-front `components/charts/seriesDashes.ts`).

### Frontend data fetching

- **vision-front API calls go through `config/visionApi.ts`.** The exception is the direct PUT to a file-service
  signed URL, which bypasses it on purpose.
- **Use React Query.** Convert a hand-rolled `useEffect` fetch when you touch it; `useEffect`s that don't fetch
  stay.
- **Stored-file references are `fileId`** (`thumbnailFileId`); `minioFileId` is gone. File-service stores on local
  disk.
