<h1><img src="apps/frontend/landing-front/public/logo.svg" width="36" alt="" /> Visin</h1>

**A clear view of your computer vision work.** Track training runs, compare results, label images, and review the
data behind each decision. Visin runs on your hardware, is open source under the AGPL-3.0, and can connect to an AI assistant.

<img src="docs/media/tour.webp" alt="A tour of Visin: a project's training runs, one opened with its curves and per-class scores, then nine runs compared at their best epoch and exported as LaTeX" width="100%" />

<table>
  <tr>
    <td width="50%"><img src="apps/frontend/landing-front/public/showcase/charts.webp" alt="Training and validation loss and mean IoU curves of one run over 100 epochs" /><br /><b>Every epoch, charted</b><br />See the curves your training script sends.</td>
    <td width="50%"><img src="apps/frontend/landing-front/public/showcase/compare.webp" alt="Nine runs compared by training time, best epoch and best validation mIoU, with a LaTeX export button" /><br /><b>Runs compared at their best</b><br />Each run at its strongest epoch, and the table ready for your paper as LaTeX.</td>
  </tr>
  <tr>
    <td><img src="apps/frontend/landing-front/public/showcase/tests.webp" alt="Per-class IoU, precision, recall and AP for five weather conditions" /><br /><b>Per class, per condition</b><br />Break test scores down to match your data.</td>
    <td><img src="apps/frontend/landing-front/public/showcase/label.webp" alt="A labeling job at 1,002 of 4,110 frames" /><br /><b>Labeling as a team</b><br />Share labeling work across your group.</td>
  </tr>
</table>

<p align="center">
  <img src="docs/media/phones.webp" alt="Visin installed on a phone: home, a project's runs, a run's mean IoU curve" width="560" /><br />
  <b>Review runs from your phone</b><br />Open Visin in the browser and add it to your home screen.
</p>

## Run it

Docker is the only requirement. No configuration: every secret has a working development default.

```sh
git clone https://github.com/visin-platform/visin.git
cd visin
docker compose up -d
```

Open <http://localhost:3000>. The first run builds the images and takes a few minutes.
Choose **Get started**; an empty installation offers **Create owner account** on its sign-in page.

- **From another machine:** `PUBLIC_HOST=http://192.168.1.10 docker compose up -d`
- **On a network:** follow [Production deployment](#production-deployment) before inviting users.
- **Stop:** `docker compose down`; add `-v` to discard the database and uploaded files too.

For a first integration, follow the [training script quickstart](apps/frontend/landing-front/src/docs/content/quickstart.mdx).
The running site also serves the [guides](http://localhost:3000/docs) and
[API reference](http://localhost:3000/docs/api).

## Connect an assistant

Anything that speaks MCP — Claude, ChatGPT — can read your runs. Point it at:

```
http://localhost:5009/mcp
```

Sign in when it asks and tick what it may do. It reads epochs, scores, benchmarks and rendered frames, and writes
findings back only if you let it — never more than your own account can see. Connected apps are listed, and can be
disconnected, in account settings. Hosted assistants need a public HTTPS address, e.g.
`https://mcp.example.com/mcp` behind your reverse proxy.

<p align="center">
  <img src="docs/media/assistant.webp" alt="An AI assistant exploring Visin training results through MCP" width="360" /><br />
  <b>Ask about your runs in plain language.</b>
</p>

## Your own vocabulary

Visin assumes nothing about what your images contain. Post results in your own terms; tables, charts and LaTeX
exports size themselves to them — two classes give you two columns, and nothing has to be registered first.

```jsonc
// POST /api/test-results — condition and class names are yours to choose
{
  "epoch": 40,
  "epoch_uuid": "…",
  "test_results": {
    "line_a": {
      // a "condition": any grouping you like
      "scratch": { "iou": 0.41, "precision": 0.55 }, // a class: whatever your model predicts
      "dent": { "iou": 0.88, "precision": 0.91 },
      "overall": { "mean_dice": 0.64 }
    },
    "line_b": { "scratch": { "iou": 0.39 }, "overall": { "mean_dice": 0.6 } }
  }
}
```

A project's optional **taxonomy** (Project → Settings → Result Labels) only changes how that reads: the name of the
condition axis ("Weather", "Site", "Split"), display names, colours and order — and, for each metric, **whether
higher or lower is better**, the one thing your data cannot say. It never restricts what a pipeline may report.

<details>
<summary><b>What's inside</b> — ten services, eight frontends</summary>

<br />

| Workspace           | Port | Purpose                                                      |
| ------------------- | ---- | ------------------------------------------------------------ |
| `vision-service`    | 4010 | Projects, training, analysis, benchmarks                     |
| `auth-service`      | 5001 | Authentication, sessions, user management                    |
| `file-service`      | 5002 | File upload and download with signed URLs                    |
| `group-service`     | 5006 | User groups                                                  |
| `label-service`     | 5008 | Labeling jobs, tasks, answers, export                        |
| `mcp-service`       | 5009 | MCP server exposing Visin data to AI assistants              |
| `dataset-service`   | 5010 | Dataset zips, their imported images, image groups            |
| `chat-service`      | 5012 | Direct messages, rooms, channels, project discussions        |
| `admin-service`     | 5016 | Platform administration, for admins only                     |
| `assistant-service` | 5018 | Vivi and the other assistants, and the worker that runs them |
| `landing-front`     | 3000 | Public landing page                                          |
| `auth-front`        | 3004 | Sign-in                                                      |
| `account-front`     | 3007 | Account settings                                             |
| `label-front`       | 3008 | Labeling workbench and job administration                    |
| `shell-front`       | 3010 | One page for Vision, Labeling and Account                    |
| `vision-front`      | 3012 | Main application UI                                          |
| `chat-front`        | 3014 | Chat and Vivi                                                |
| `admin-front`       | 3016 | Administration                                               |

Each app has its own `package.json`, `Dockerfile` and `compose.yml`, and depends on nothing outside its own
directory at build or run time. MongoDB serves every service except file-service; Redis serves dataset-service's
import queue. The root `compose.yml` runs both.

</details>

## How it fits together

Six web apps in the browser, seven small services behind them, MongoDB and Redis for storage. The
[architecture page](apps/frontend/landing-front/src/docs/content/architecture.mdx) (`/docs/architecture` on a running
Visin) walks through it, and each diagram is an SVG in
[`public/architecture/`](apps/frontend/landing-front/public/architecture), drawn by `npm run diagrams`.

<img src="apps/frontend/landing-front/public/architecture/containers.svg" alt="Six web apps call seven backend services, which store data in MongoDB, Redis and a file-storage volume. Training scripts call the vision service and AI assistants call the MCP service." width="100%" />

## Develop on it

<details>
<summary><b>Local development steps</b></summary>

<br />

Hot reload additionally needs **Node.js 26+**, matching CI and the images.

```sh
npm install

# one .env per app, from the templates beside them
for f in apps/backend/*/.env.example apps/frontend/*/.env.example; do cp -n "$f" "${f%.example}"; done

docker compose up -d mongodb redis   # data stores only; the apps run on the host
npm run dev
```

The copied `.env` files run as they are: every app shares the same `dev-only-…` secrets, which the services refuse
under `NODE_ENV=production`. Mongo and Redis are published on `127.0.0.1` only.
`npm run dev:back` and `npm run dev:front` start each half; `--profile tools` on the compose command adds
mongo-express on <http://localhost:8081>.

To work on one part, start only what it needs, and give an empty database something to show:

```sh
npm run dev:app -- vision   # auth, file, group and vision services, the shell and vision-front (--list for every area)
npm run dev:seed            # two accounts and two projects with training runs, through the API, on localhost only
```

The seed prints its logins (`dev@example.test`, and `admin@example.test` when it set up the database). Seed only a
database meant for development. `node scripts/demo-run.mjs` sends one more run, slowly enough to watch.

```sh
npm run lint                                # oxlint, zero warnings allowed (every workspace; fast)
npm run typecheck --workspace=vision-service
npm test --workspace=vision-service         # Vitest; scope test runs to one workspace at a time
npm run test:coverage --workspace=vision-service   # every workspace enforces a coverage floor
npm run test:e2e --workspace=chat-front     # a front's Playwright suite (account, auth, chat, label, landing, shell, vision)
npm run check:repo                          # the repo-wide CI checks: lib pins, lockfiles, docs, diagrams, API specs
npm run format                              # Prettier
node scripts/check-plan.mjs                 # which of these your change needs, in order
```

The e2e suites need Playwright's browser once per machine, and again when `@playwright/test` is upgraded
(a version that wants a different build fails with "Executable doesn't exist"):

```sh
npx playwright install chromium
```

**Browser tooling for Claude (Playwright MCP).** `.mcp.json` gives Claude Code a real browser, to open a running
app, click through a change and look at the result. Two servers share `playwright.mcp.json`: `playwright` (a desktop
window, 1280×800) and `playwright-mobile` (a phone: touch, no hover, which is what the composer and the call screen
use to tell one from the other). Start the apps (`npm run dev:front`) and ask for <http://localhost:3010>. The
browser starts with an empty profile, may only reach `localhost` (and the font hosts), and has a fake camera and microphone, so calls and
camera can be tried without a device (a real screen picker and a real phone cannot be). The pinned version is in both
entries of `.mcp.json`; Claude Code asks once to approve project servers.

It is set up to be cheap to read: images are left out of replies (a screenshot is saved to `.playwright-mcp/`, and
only looked at when asked), generated code is off, and only console warnings and errors come back. An action's reply
is a few lines; the page itself comes as YAML from `browser_snapshot`, so what costs tokens is the size of the page
asked about. `playwright-mobile` pages are lighter. Only `localhost` and the font hosts the apps load from can be
reached. For a change that should stay fixed, write an e2e spec instead: it is checked on every run and costs
nothing to repeat.

</details>

## Administration

The separate Admin UI manages users, Vivi configuration, usage and budgets; see the
[admin-service](apps/backend/admin-service/README.md) and [admin-front](apps/frontend/admin-front/README.md)
READMEs. System monitoring remains in Grafana.

## Production deployment

<details>
<summary><b>Deployment steps</b></summary>

<br />

The root `compose.yml` runs one host with a single public hostname and distinct
ports for each app and API. Copy [the root template](.env.example) to `.env` and set
`JWT_SECRET`, `INTERNAL_SERVICE_TOKEN`, `FILE_SERVICE_API_KEY` and
`FILE_SERVICE_HMAC_SECRET` to fresh random values. Set `NODE_ENV=production`,
`PUBLIC_HOST=https://visin.example.com`, `COOKIE_DOMAIN=visin.example.com`,
`COMPOSE_BIND=127.0.0.1` and `CORS_ORIGIN` to all six HTTPS frontend origins.
For the example hostname, the CORS value is:

```dotenv
CORS_ORIGIN=https://visin.example.com:3000,https://visin.example.com:3004,https://visin.example.com:3007,https://visin.example.com:3008,https://visin.example.com:3010,https://visin.example.com:3012
```

Use your own hostname. Set `API_KEY_ENCRYPTION_SECRET` if users need to create API keys.

Put a TLS reverse proxy on the same host. Bind its listeners to the host's public
address so they do not conflict with Docker's loopback listeners. It must listen on
each published application port and forward to the matching `127.0.0.1` port; for example,
`https://visin.example.com:3000` → `127.0.0.1:3000` and
`https://visin.example.com:5001` → `127.0.0.1:5001`. `PUBLIC_HOST` must not
include a port because Compose appends one. With `COMPOSE_BIND=127.0.0.1`,
clients cannot reach the plain HTTP ports directly. MongoDB and Redis are
already bound to loopback. Start the stack with `docker compose up -d`.

To deploy services individually, use each app's `.env.example` and
`compose.yml`. Provide MongoDB, Redis (for dataset-service), and the shared
secrets and URLs needed by that app. The per-service files join an external
Docker network; create it once before starting them:

```sh
cp apps/backend/auth-service/.env.example apps/backend/auth-service/.env
# Fill in the production values in that file.
docker network create visinnet
docker compose --env-file apps/backend/auth-service/.env -f apps/backend/auth-service/compose.yml up -d
```

The per-service image names default to `ghcr.io/visin-platform` for
`linux/amd64` and `linux/arm64`; their Compose files also support local
builds. Pin `TAG` to a release and set `REGISTRY` if you mirror the images.
For separate hostnames, configure browser-facing URLs for each service and
set `COOKIE_DOMAIN` to their shared parent domain.

</details>

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · Security issues:
[SECURITY.md](SECURITY.md), not a public issue · [Changelog](CHANGELOG.md) · [Licence](#licence)

## Licence

Visin's services and web apps are free software under the [GNU Affero General Public License v3.0](LICENSE). If you
run a modified Visin as a service, the AGPL asks you to offer your users the source of your modifications. The shared
libraries (`libs/*`, published to npm as `@visin/backend-core` and `@visin/frontend-core`) stay under the
[MIT licence](libs/backend-core/LICENSE), so they are easy to build on.

The [NOTICE](NOTICE.md) lists the copyright, the attribution a copy has to keep (AGPL section 7), and what the name
"Visin" and its logo may be used for. Releases before the switch to the AGPL stay under the MIT licence for anyone who
already has them.
