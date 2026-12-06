import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const hook = fileURLToPath(new URL('./after-edit.mjs', import.meta.url));
const root = fileURLToPath(new URL('../..', import.meta.url));
// Needs the repo's own Prettier and oxlint; CI's agent-tooling job installs nothing, so it skips there.
const installed = existsSync(join(root, 'node_modules', '.bin', 'oxlint'));

function run(file) {
  return spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: file } }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf8'
  });
}

function inWorkspace(name, source, check) {
  const dir = mkdtempSync(join(root, 'apps', 'backend', 'vision-service', 'src', '.hook-test-'));
  try {
    const file = join(dir, name);
    writeFileSync(file, source);
    check(run(file), file);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('formats the edited file and passes clean code', { skip: !installed }, () =>
  inWorkspace('clean.ts', 'export const value   =  1\n', (result, file) => {
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(file, 'utf8'), 'export const value = 1;\n');
  })
);

test('hands lint errors back, the visin rules included', { skip: !installed }, () =>
  inWorkspace('peer.ts', 'export const load = () => fetch("http://peer.example.test");\n', (result) => {
    assert.equal(result.status, 2);
    assert.match(result.stderr, /no-bare-fetch/);
  })
);

test('ignores files outside the repo and missing files', () => {
  assert.equal(run('/nonexistent/file.ts').status, 0);
});
