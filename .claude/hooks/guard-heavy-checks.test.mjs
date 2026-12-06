import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const hook = fileURLToPath(new URL('./guard-heavy-checks.mjs', import.meta.url));
const root = '/repo';

function run(command, { cwd = root, background = false } = {}) {
  const result = spawnSync(process.execPath, [hook], {
    input: JSON.stringify({ cwd, tool_name: 'Bash', tool_input: { command, run_in_background: background } }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf8'
  });
  return result.status;
}

test('blocks runs across every workspace', () => {
  for (const command of [
    'npm test',
    'npm run test:coverage',
    'npm run typecheck',
    'npm run test:e2e 2>&1 | tail',
    'npm test --workspaces --if-present',
    'cd apps/frontend/vision-front && npm test --workspaces'
  ]) {
    assert.equal(run(command), 2, command);
  }
});

test('allows runs scoped to one workspace', () => {
  for (const command of [
    'npm test --workspace=vision-service -- projects',
    'npm run typecheck -w vision-front',
    'npm run lint',
    'npm run check:repo',
    'cd apps/backend/vision-service && npm test 2>&1 | tail -n 40',
    '(cd apps/frontend/vision-front && npx vitest related src/App.tsx --run)'
  ]) {
    assert.equal(run(command), 0, command);
  }
  assert.equal(run('npm test', { cwd: '/repo/apps/backend/auth-service' }), 0);
});

test('blocks parallel and background test runs', () => {
  assert.equal(run('npm test --workspace=a & npm test --workspace=b'), 2);
  assert.equal(run('npx vitest related src/a.ts --run', { background: true }), 2);
  assert.equal(run('node scripts/test-brief.mjs apps/backend/vision-service', { background: true }), 2);
  assert.equal(run('npm run dev', { background: true }), 0);
});

test('ignores test commands that are only text in a heredoc or a string', () => {
  assert.equal(run("python3 - <<'EOF'\ns = 'run `npm test` & never `&`'\nEOF\ntail -5 AGENTS.md"), 0);
  assert.equal(run('cat > notes.md <<EOF\nnpm test & npm run build\nEOF'), 0);
  assert.equal(run('git commit -m "docs: say npm test & build run one at a time"'), 0);
  assert.equal(run("cat <<'EOF'\ntext\nEOF\nnpm test & npm test"), 2);
});

test('lets a run the user asked for through', () => {
  assert.equal(run('VISIN_ALLOW_HEAVY=1 npm run test:coverage'), 0);
});
