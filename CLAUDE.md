# CLAUDE.md

The project's rules for every coding agent are in [AGENTS.md](AGENTS.md); this file adds Claude Code's own tooling.

@AGENTS.md

## Claude Code in this repo

Area rules load on their own: a `CLAUDE.md` beside the code (listed in AGENTS.md "Area rules") loads once you touch a
file in its folder. vision-front, chat-service and frontend-core import the one they share.

**Hooks** (`.claude/settings.json`):

- Before Bash: `guard-heavy-checks.mjs` refuses test, coverage, e2e, typecheck or build runs across every workspace,
  and any test run started with `&` or in the background. If the user asked for such a run, prefix the command with
  `VISIN_ALLOW_HEAVY=1` and say so.
- After Edit or Write: `after-edit.mjs` runs Prettier on the file (don't format by hand) and lints it with its
  workspace's oxlint config; a lint error comes straight back to fix.

Personal settings go in `.claude/settings.local.json` and personal notes in `CLAUDE.local.md`. Both are gitignored.
