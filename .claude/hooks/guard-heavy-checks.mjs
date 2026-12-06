#!/usr/bin/env node
/**
 * PreToolUse(Bash): refuse the check runs that have run this machine out of memory and killed the editor
 * (AGENTS.md, "Before finishing a change"):
 *   - a test, coverage, e2e, typecheck or build run across every workspace (at the root, or with --workspaces);
 *   - test or build runs started in parallel (`&`) or in the background.
 * A run the user asked for goes through with VISIN_ALLOW_HEAVY=1 in front of the command.
 * Exit 2 blocks the call and shows stderr to the agent; exit 0 lets the normal permission flow decide.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
const raw = String(input.tool_input?.command ?? '');
if (/\bVISIN_ALLOW_HEAVY=1\b/.test(raw)) process.exit(0);
// Only what the shell runs counts: text in a heredoc or a quoted string (a doc being written, a commit message) that
// mentions `npm test` or `&` is not a test run.
const command = raw
  .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g, ' ')
  .replace(/'[^']*'/g, "''")
  .replace(/"(?:\\.|[^"\\])*"/g, '""');

const root = resolve(process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? '.');
const atRoot = resolve(input.cwd ?? root) === root && !/(^|[;&|(]\s*)cd\s/.test(command);

const testRun =
  /\b(?:npm\s+(?:run\s+)?(?:test|test:coverage|test:e2e|build)\b|npx\s+(?:vitest|playwright)\b|vitest\b|test-brief\b|playwright\s+test\b|tsc\b)/;
const workspaceScript = /\bnpm\s+(?:run\s+)?(test|test:coverage|test:e2e|typecheck|build)\b([^;&|]*)/g;

function block(reason) {
  process.stderr.write(
    `${reason}\nSee "Before finishing a change" in AGENTS.md: scope checks to one workspace, run them one after ` +
      'another in the foreground, and size them to the change (scripts/check-plan.mjs plans this). If the user asked for ' +
      'this run, say so and prefix the command with VISIN_ALLOW_HEAVY=1.\n'
  );
  process.exit(2);
}

for (const [, script, args] of command.matchAll(workspaceScript)) {
  if (/--workspaces\b/.test(args) || (atRoot && !/(?:--workspace[= ]|\s-w\s|--prefix\b)/.test(args))) {
    block(`Blocked: \`npm ${script}\` here runs every workspace back to back.`);
  }
}
// A lone `&` (not `&&`, `>&` or `&>`) starts a job in parallel.
if (testRun.test(command) && /(?<![&>])&(?![&>])/.test(command)) {
  block('Blocked: test or build runs started in parallel with `&`.');
}
if (input.tool_input?.run_in_background === true && testRun.test(command)) {
  block('Blocked: a test or build run in the background can overlap the next one.');
}
process.exit(0);
