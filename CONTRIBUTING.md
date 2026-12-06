# Contributing to Visin

## Getting started

1. Fork the repository and clone your fork.
2. Follow [Develop on it](README.md#develop-on-it) in the README. For the API,
   see the [training script quickstart](apps/frontend/landing-front/src/docs/content/quickstart.mdx).
3. Create a branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```

## Branch naming

| Prefix      | When to use                          |
| ----------- | ------------------------------------ |
| `feat/`     | New feature                          |
| `fix/`      | Bug fix                              |
| `chore/`    | Tooling, deps, config                |
| `docs/`     | Documentation only                   |
| `refactor/` | Refactoring without behaviour change |

## Commit messages

This project uses [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(vision-service): add export to CSV
fix(auth-service): reject empty JWT_SECRET at startup
docs: update local development setup
```

## Project rules and checks

[AGENTS.md](AGENTS.md) holds the project's rules: architecture, conventions, and the checks to run before a change
is done. Rules for one area live beside it, in the `CLAUDE.md` files under `apps/`. It is written for coding agents
and people alike. `node scripts/check-plan.mjs` prints the checks your change needs. Run them for each
affected workspace (`npm test --workspace=<name>`), not for the whole repo at once, and finish with
`npm run check:repo`.

## Pull requests

- Keep PRs focused — one concern per PR.
- Include a short description of what changed and why.
- If your change touches a backend service, verify the relevant endpoints still work locally.
- If your change touches a frontend, verify it in a browser against the local dev server.

## Licence of contributions

By opening a pull request you agree that your contribution is licensed under the same licence as the part of the
repository it changes: the AGPL-3.0 for services and web apps, the MIT licence for `libs/*` (see the README). You keep
your copyright. Add your name to nothing; the history records who wrote what.

## Code style

- TypeScript strict mode is enabled — no `any` unless unavoidable.
- No `console.log` in committed code — use the existing error handling patterns.
- No commented-out code blocks.

## Environment variables

Never commit real credentials. Use the `.env.example` files as templates and keep secrets out of git.
