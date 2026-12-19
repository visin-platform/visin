# Fronts

Rules for every web app under `apps/frontend/` and for `libs/frontend-core`. The repo-wide rules are in
[AGENTS.md](../../AGENTS.md).

### Folder layout

Every front's `src/` is laid out the same way; `scripts/check-front-layout.mjs` (in `check:repo`) fails on anything
else.

- **At the root:** only `main.tsx`, `App.tsx` and its test, `vite-env.d.ts` and `index.css`.
- `pages/`, `routes/`, `components/` (subfolders by feature), `config/`, `contexts/`, `federation/`, `test/`.
- `services/`: HTTP calls and their response types, nothing else.
- `queries/`: `queryClient.ts`, `keys.ts` and one `use<Resource>.ts` per resource. Components call these and never
  `useQuery`, `useMutation` or `useQueryClient` themselves (the layout check fails on it).
- Query keys come from `queries/keys.ts` (`queryKeys.papers(id)`; with no arguments, the prefix of all of them).
  Lint (`visin/no-inline-query-key`) fails on a key spelled out anywhere else.
- `hooks/`: hooks that read no server data; one that calls React Query belongs in `queries/`. `utils/`: pure helpers.
  `types/`: shared types.
- **Feature folders** hold one feature's own components, hooks and helpers: chat `appearance/`, label `editor/` and
  `localModel/`, landing `docs/`, vision `costing/`, `providers/` and `taxonomy/`. `calls/` (chat) is where calling
  lives. A new one is added to the check.
- Tests sit beside what they test.

### Build and test config

- `vite.config.ts` is `defineFrontConfig({ root, port, federation, thresholds })` from `@visin/frontend-core/vite`;
  vitest reads it too. Anything every front needs goes in the lib, and only what one front needs in its `overrides`.
- `tsconfig.app.json` extends `@visin/frontend-core/tsconfig.front.json`.
- The app's React Query client is `createAppQueryClient()` from `@visin/frontend-core/query`.

### Page states and notices

- **A query's loading, failed and empty states:** `<QueryState query={…} empty={<EmptyState … />}>` from
  `@visin/frontend-core`, not another `isPending ? … : isError ? …` chain (lint: `visin/no-hand-query-state`).
  `onRetry` adds a Retry button; `renderError` draws the failure in a quiet place, such as a feed section.
- **An error's words:** `errorMessage(err, fallback)`, never `err instanceof Error ? err.message : …`.
- **A short notice** ("Saved", "Copied"): `useToast()`. The page's root mounts one `<ToastHost />` (shell-front's
  `App`, or a front's own `main.tsx`), never a `RemoteApp`.

Older pages may still write the error and notice states by hand; move them over when you touch them.

### Runtime files

- `nginx.conf` and `docker-entrypoint.sh` are the same in every front. Change them in `scripts/front-runtime/` and run
  `npm run front-runtime`; `check:repo` fails on a copy that differs.
- A value the browser needs is a line in the front's `config.keys`; the entrypoint writes `config.json` from it.
- A front's own locations go in `nginx.front.conf`, and its own start-up steps in `entrypoint.extras.sh` (copied by
  its Dockerfile).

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
  - landing-front is light only, by design. It draws its own dark bands, so it is exempt from `no-color-literals`;
    the other colour rules apply to it.
- **No colour literals:** lint (`visin/no-color-literals`) fails on hex, `rgb()` and `hsl()` outside tests and
  frontend-core's `theme/`, where they are defined.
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

### Component accessibility standard

The target is WCAG 2.1 AA ([what we tell people](../../docs/accessibility.md)); a few rules also meet 2.2 criteria.
For new or updated components, follow the rules below and verify behavior in the supported layouts and themes.

| #   | Rule                                                                                                                                                                                                                                                                                                                                                                            | WCAG                         | Enforced by                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | --------------------------------------------- |
| R1  | **Native first.** An action is a `button`, navigation is a link with an `href` (router `Link`/`to`), choices are inputs. No `onClick` on `Box`, `Typography`, `TableCell`, `TableRow` or `img`. A clickable row also holds a real link or button that does the same thing.                                                                                                      | 2.1.1, 4.1.2                 | Accessibility lint and component tests        |
| R2  | **Every control has a name.** Icon-only controls take `aria-label` or a string Tooltip `title`. Repeated actions say what they act on: “Revoke key _name_”, “Manage _user_”. The visible label is part of the accessible name.                                                                                                                                                  | 2.4.6, 2.5.3, 4.1.2          | Accessible-name lint, component tests, review |
| R3  | **State is exposed, not only drawn.** Selected, pressed, expanded, sorted, checked, invalid and busy use native state or `aria-*`. Colour is never the only cue.                                                                                                                                                                                                                | 1.3.1, 1.4.1, 4.1.2          | Component tests, review                       |
| R4  | **Keyboard does what pointer does.** Composite widgets (tabs, menus, listbox, grid) follow [ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/) keys. A drag has a non-drag alternative. A single-key shortcut is scoped to focus or can be switched off.                                                                                                                      | 2.1.1, 2.1.4, 2.5.7          | e2e, review                                   |
| R5  | **Focus is visible and goes somewhere useful.** The theme draws the focus ring, and components do not override it. Dialogs and menus return focus to their trigger, or to the nearest surviving control when the trigger is gone (`useFocusAfterClose`, never a timer: `visin/no-deferred-focus`). Hidden content has no tab stops. Fixed bars never cover the focused element. | 2.4.3, 2.4.7, 2.4.11         | Focus lint, focus tests, e2e                  |
| R6  | **One announcement per change.** Status goes through Core `ToastHost` or `StatusMessage`, not ad hoc `aria-live`. Loading indicators have a name. Background refreshes are silent.                                                                                                                                                                                              | 4.1.3                        | review, unit tests                            |
| R7  | **Forms explain themselves.** Visible label, errors tied to their field via `helperText`/`aria-describedby`, `autocomplete` on personal fields, and paste allowed. Submitting with errors moves focus to the first one.                                                                                                                                                         | 1.3.5, 3.3.1–3, 3.3.7–8      | Component tests, review                       |
| R8  | **Theme tokens only.** No colour literals (already `visin/no-color-literals`). Text ≥4.5:1, large text and UI indicators ≥3:1, checked centrally in `theme.test.ts`.                                                                                                                                                                                                            | 1.4.3, 1.4.11                | lint, theme tests                             |
| R9  | **Fits and reflows.** Targets ≥24×24 CSS px or properly spaced. Content works at 320 px wide, 200% text and the 1.4.12 spacing overrides. Text containers have no fixed heights. Only tables and canvases scroll in two dimensions.                                                                                                                                             | 1.4.4, 1.4.10, 1.4.12, 2.5.8 | Theme checks, e2e, review                     |
| R10 | **Scrollable regions can be reached.** An overflowing region that is not itself a control has `tabIndex={0}`, `role="region"` and a name.                                                                                                                                                                                                                                       | 2.1.1                        | Accessibility lint, Component tests           |
| R11 | **Motion respects the user.** Animation and transition come from the theme and stop under `prefers-reduced-motion`. Anything moving or auto-updating for more than 5 s can be paused.                                                                                                                                                                                           | 2.2.2                        | Theme checks, review                          |
| R12 | **Media and graphics have alternatives.** `alt` on images (`""` when decorative), a data view for every chart, captions on recorded video and transcripts for audio.                                                                                                                                                                                                            | 1.1.1, 1.2.x                 | Accessibility lint, review                    |
