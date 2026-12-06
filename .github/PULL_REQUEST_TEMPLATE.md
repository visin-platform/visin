## What does this PR do?

<!-- A short description of the change and why it's needed. -->

## Affected workspaces

<!-- e.g. vision-service, vision-front — CI only runs lint/tests for changed workspaces. -->

## Checklist

- [ ] The checks in [AGENTS.md](../AGENTS.md#before-finishing-a-change) pass for each affected workspace
      (`node scripts/check-plan.mjs` lists them): lint, typecheck, tests
- [ ] `npm run check:repo` passes (lib pins, lockfiles, doc links, diagrams, API specs)
- [ ] An API change updates the service's `docs/openapi.yml`
- [ ] Tests added/updated for new behaviour (where applicable)
- [ ] Branch follows naming convention (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`)
