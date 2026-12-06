#!/usr/bin/env node
/**
 * PostToolUse(Edit|Write), for the file the agent just changed:
 *   1. format it with the repo's Prettier, so formatting never shows up as a diff or a failed check;
 *   2. lint it with its workspace's oxlint config (the `visin/*` rules included), and hand any error straight back,
 *      so it is fixed while the file is open rather than found at the end.
 * Exit 2 shows stderr to the agent (the edit itself has already happened); exit 0 says nothing.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';

let input;
try {
  input = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
const root = resolve(process.env.CLAUDE_PROJECT_DIR ?? '.');
const file = input.tool_input?.file_path ? resolve(input.tool_input.file_path) : null;
if (!file || !existsSync(file)) process.exit(0);
const rel = relative(root, file);
if (rel.startsWith('..') || rel.split('/').includes('node_modules')) process.exit(0);

const bin = (name) => join(root, 'node_modules', '.bin', name);

if (existsSync(bin('prettier'))) {
  spawnSync(bin('prettier'), ['--write', '--ignore-unknown', '--log-level=silent', rel], {
    cwd: root,
    timeout: 20_000
  });
}

const linted = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.mts', '.cjs'];
if (!linted.includes(extname(file)) || !existsSync(bin('oxlint'))) process.exit(0);
// The nearest workspace with its own config, the same one `npm run lint` uses there.
let dir = dirname(file);
while (dir.startsWith(root) && dir !== root && !existsSync(join(dir, '.oxlintrc.json'))) dir = dirname(dir);
if (!existsSync(join(dir, '.oxlintrc.json')) || dir === root) process.exit(0);

const lint = spawnSync(bin('oxlint'), ['--deny-warnings', relative(dir, file)], {
  cwd: dir,
  encoding: 'utf8',
  timeout: 20_000
});
if (lint.status !== 0 && lint.status !== null) {
  const output = `${lint.stdout}${lint.stderr}`.trim().split('\n').slice(0, 60).join('\n');
  process.stderr.write(`Lint found problems in ${rel} (fix them now; \`npm run lint\` fails on them):\n${output}\n`);
  process.exit(2);
}
process.exit(0);
