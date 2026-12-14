# @visin/frontend-core

Shared frontend auth/API-client logic for Visin frontends.

## Installation

```bash
npm install @visin/frontend-core
```

## Usage

```typescript
import { createApiClient } from '@visin/frontend-core';
import { getGlobalConfig } from './ConfigProvider';

export const api = createApiClient({
  baseUrl: () => getGlobalConfig().VISION_PUBLIC_URL || 'http://localhost:4010',
  onUnauthorized: () => {
    window.location.href = '/login';
  }
});

const { data: project } = await api.get<{ success: true; data: { _id: string; name: string } }>(
  '/api/projects/<project-id>'
);
```

Adapt the config import to your app. The client sends the shared HTTP-only `access_token` cookie with each request
(`credentials: 'include'`). Browser code does not read or store the JWT. Use a
project token or user API key in a non-browser client instead.

The package also exports `createAuthService`, `createAuthContext`, route guards,
navigation, configuration and shared UI components. Each frontend creates its
own auth context with the shared factory so it can run both standalone and in
`shell-front`.

## Composing a screen

Use [the frontend accessibility standard](../../apps/frontend/CLAUDE.md#component-accessibility-standard) when building
with shared components. Keep the main landmark in `AppLayout`. Give the page one title, either from the layout or
from `PageHeader`. Keep permissions, queries and mutations in the app.

| Task                    | Components                                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| Browse a collection     | `Page`, `FilterBar`, `SearchField`, `QueryState`, `EmptyState`, `ListRow`, `ResultsPagination` |
| Group related content   | `PageSection`, `SectionTabs`, `Disclosure`                                                     |
| Show a table            | `TableRegion` around a native table, with a label and scoped headers                           |
| Create, edit or confirm | `FormDialog`, `FormSection`, `FormErrorSummary`, `ConfirmDialog`, `ResponsiveActions`          |
| Report status           | `StatusMessage`, `StatusChip`, `useToast`, `LiveUpdatesButton`                                 |
| Share or copy content   | `ShareButton`, `CopyButton`, `Markdown`                                                        |

For a collection with its own heading, compose the page from a query and linkable rows.

```tsx
import { EmptyState, ListRow, Page, PageSection, QueryState } from '@visin/frontend-core';
import FolderIcon from '@mui/icons-material/FolderOutlined';

function Datasets({ query }: { query: { data?: { id: string; name: string }[]; error: unknown } }) {
  return (
    <Page title="Datasets">
      <QueryState
        query={{ data: query.data, error: query.error }}
        empty={<EmptyState icon={<FolderIcon />} title="No datasets yet" />}
      >
        {(datasets) => (
          <PageSection title="Available datasets">
            {datasets.map((dataset) => (
              <ListRow key={dataset.id} title={dataset.name} to={`/datasets/${dataset.id}`} />
            ))}
          </PageSection>
        )}
      </QueryState>
    </Page>
  );
}
```

For detail views, give each section a heading and attach occasional actions with `ResponsiveActions`.
Use `SectionTabs` to switch panels within a view. Give the tab list a label, supply the selected value and
keep the URL state in the app. For create or edit flows, use `FormDialog` to get a named dialog and native form submission. For destructive actions, use `ConfirmDialog` with the busy and error state from the mutation.
If a confirmed action removes its trigger, move focus to a surviving control, such as the next row or list heading.

Use `FilterBar` with a controlled `SearchField` for submitted searches. Keep the committed filters and page in the URL
when the view needs to support bookmarks and browser history. In that case, render each `ResultsPagination` item as
a router link. Render a visible count in a persistent status region so search results can be announced without moving focus.
Give a keyboard-scrollable code block a named `ScrollRegion` with `component="pre"`. Use `TableRegion` around native
table markup and label the table and the scrolling region for their respective purposes.

Import `expectNoAxeViolations` from `@visin/frontend-core/testing` in Vitest tests for new components. Check the
open state of dialogs and menus as well as their initial render. Use a browser for rendered contrast, focus
visibility and target size, which jsdom cannot measure.

## Build and test config

A front's `vite.config.ts` names only what is its own. The dev server, build, tests and coverage come from the lib:

```typescript
import { defineFrontConfig } from '@visin/frontend-core/vite';

export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3012,
  federation: { name: 'vision', exposes: { './App': './src/federation/RemoteApp.tsx' } },
  thresholds: { statements: 91, branches: 83, functions: 88, lines: 92 }
});
```

It needs `vite`, `vitest` and `@vitejs/plugin-react`, plus `@module-federation/vite` for a front that federates.
Its `tsconfig.app.json` extends `@visin/frontend-core/tsconfig.front.json`, and its app-wide React Query client is
`createAppQueryClient()` from `@visin/frontend-core/query`.

## Optional frontend observability

The separate `@visin/frontend-core/observability` export provides
`initializeFrontendObservability`, `trackFrontendPageView`, and
`reportFrontendError`. Import it dynamically after loading runtime config, before
mounting API consumers. A missing collector URL disables initialization. The
versioned window-level instance is shared across independently bundled remotes;
the host router owns page-view events.

Faro captures errors, Web Vitals, sessions and browser traces. For configured API
base URLs, fetch/XHR completion emits an `api_request` event containing normalized
operation, method, status, outcome, duration in seconds and originating trace ID.
Duration covers body transfer, not application JSON parsing or React rendering.
Browser SDK sessions are volatile (no persistent visitor identifier); configured
session sampling applies to all signals, so sampled visit totals are not exact
usage counts. Unsampled sessions do not suppress independent backend sampling.

The initial conservative redaction removes user metadata, raw page URLs, console
logs, exception text/context, Web Vitals DOM attribution and free-form span data.
Stack frames retain bundle paths and coordinates without query strings for future
source-map processing. This intentionally limits error grouping until a reviewed
message/fingerprint policy is added. Route normalization keeps only listed route
words and turns every other segment into `:id`. Pass the app's words as
`routeSegments` (shell-front generates them from the route definitions with
`npm run telemetry:routes`); a missing word coarsens a row, it never leaks a name.
Faro's own `faro.tracing.*` span-mirror events are dropped, and an item the sanitizer
cannot process is dropped rather than sent. A page view tracked before the SDK is
ready is sent once it is.

`collectorUrl` and the API URLs may be paths (`/collect/faro`), resolved against the
page, which keeps delivery same-origin on every hostname serving the app. Any other
non-absolute value disables collection.

The shell-front pilot has one runtime setting, `FARO_COLLECTOR_URL` (empty disables
it). Environment comes from the build mode, the release is baked in at image build
(`APP_VERSION`), and sampling is the default 1. Standalone app integration,
streaming/upload policy, private source maps and production alerts
remain tracked in the root `todo.md`. The collector/dashboard configuration lives
in visin-ops. Browser traces can share backend trace IDs via W3C headers; the
backend must also have OTLP export enabled to make its spans visible in Jaeger.

After building this library and shell-front, run
`node scripts/test-faro-browser.mjs` from the repository root for a real Chromium
smoke test against temporary local APIs and a mock collector. It checks page-view
and request events, exported spans, cross-origin trace headers, and URL redaction.
