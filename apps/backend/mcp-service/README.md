# mcp-service

The [Model Context Protocol](https://modelcontextprotocol.io) server assistants connect to. It reads datasets,
training runs, results and papers, and writes the few things a person does by hand: naming a project, renaming or
retagging a run, recording a finding. It holds no domain data: every call goes over HTTP to vision-service or
dataset-service with the caller's own credential, so a tool can see only what its caller can.

## Routes

| Route                                       | What it is                                       |
| ------------------------------------------- | ------------------------------------------------ |
| `POST /mcp`                                 | The MCP endpoint (Streamable HTTP)               |
| `GET /.well-known/oauth-protected-resource` | Tells a client where to get a token (RFC 9728)   |
| `GET /health/live`                          | Liveness                                         |
| `GET /metrics`                              | Prometheus metrics; keep it off the public proxy |

## Credentials and scopes

A request carries `Authorization: Bearer` with a user API key or an OAuth access token issued by auth-service for
this server (`MCP_PUBLIC_URL` is the token's audience). The tools listed for a request are only the ones its scopes
allow, so a read-only key never sees a write tool.

## Local development

```bash
npm install
cp apps/backend/mcp-service/.env.example apps/backend/mcp-service/.env
npm run dev --workspace=mcp-service
```

It listens on `PORT` (5009) and needs MongoDB (to verify API keys), vision-service and dataset-service. Each variable
is described in [.env.example](.env.example); the service refuses to start without the ones it asserts in
[src/index.ts](src/index.ts).

## Code

```
src/app.ts       the HTTP app: authentication, the MCP transport, discovery and health
src/tools/       one module per domain, each declaring the scopes it needs (tools/index.ts lists them)
src/schemas/     Zod shapes of what vision-service and dataset-service answer
src/vision.ts    the calls to vision-service; datasets.ts, to dataset-service
src/audit.ts     times each tool call and records who made it
```

A new domain is a new module in `src/tools/` with its scopes, added to `MODULES`. Every tool answers through `ok`
(`tools/module.ts`), which caps what one result may return.

This service declares its own `zod` (the MCP SDK peer-depends on it) and does not use backend-core's
`createBaseApp`, so it mounts the metrics and tracing middleware itself.
