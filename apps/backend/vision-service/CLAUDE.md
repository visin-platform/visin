# vision-service and vision-front

Domain rules for projects, results and costs. vision-front loads this file too. The repo-wide rules are in
[AGENTS.md](../../../AGENTS.md).

### vision-service project privacy

- **Every project-scoped read calls `checkProjectAccess(userId, projectId)`** (`services/projectAccessService.ts`),
  or it leaks private projects. Every training has a project; no project means no access.
- **Endpoints with no project filter** still scope to `getVisibleProjectIds`/`getVisibleTrainingIds`.
- **Editor groups** (`editorGroupIds`) give their members `contribute`.
- **Pipeline keys** are confined to their own project by `isWithinTokenScope`/`tokenProjectId()`.
- **Per-row checks** use `createProjectAccessChecker(userId)`: one per request, never hoisted to module scope, or
  privacy changes are served from a stale memo.

### Results taxonomy (vision)

- **Results are open blobs, and readers discover their contents.** `Epoch.results` and `TestResult.test_results`
  are `Mixed`; `taxonomy/discover.ts` finds conditions, classes and metrics.
- **`Project.taxonomy` only decorates** (labels, colours, order, metric `direction`) and never gates a write.
- **`taskType` only seeds presets at creation**; nothing branches on it.
- **`direction` decides "best"**: for a loss or a latency, best is the minimum.
- **No literal class or condition names** (`'day_fair'`, `'vehicle'`) in vision-front application code; lint
  (`visin/no-taxonomy-literals`) fails on the unambiguous ones. Fixtures may use them.
- **`DatasetImage.condition` is a free string.**

### Project cost rates

- **No default rate.** `Project.costing` (`cpuRatePerHour`, `gpuRatePerHour`, `currency`) prices a project only
  when both rates are set.
  - Otherwise `resolveCosting` returns `null`, the API omits the money fields and the UI shows `-`.
- **Resolve rates per row** (`costingByProject` / `costingFor`): one query can span projects.
- **Mixed currencies** in a total report `currency: 'MIXED'`.
- **Format money with `Intl.NumberFormat`**, never a hard-coded symbol.

### Calls out

- `src/clients/projectGroupsClient.ts` reads group-service with a 30-second, read-only HMAC assertion (see
  [Service specifics](../../../AGENTS.md#service-specifics)). Don't reuse it for a call that writes.
