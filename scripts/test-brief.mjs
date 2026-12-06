#!/usr/bin/env node
/**
 * Run a workspace's Vitest and print only what an agent needs: the totals, and each failure with its first lines.
 * A plain `| tail` can cut the failures off, because Vitest prints them before its summary.
 *
 *   node scripts/test-brief.mjs apps/backend/vision-service                       # the whole suite
 *   node scripts/test-brief.mjs apps/backend/vision-service related src/a.ts      # what a change can affect
 *   node scripts/test-brief.mjs apps/backend/vision-service src/__tests__/routes  # a path filter
 *   node scripts/test-brief.mjs apps/backend/vision-service --coverage            # with coverage floors
 *
 * Exits with Vitest's own status.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

const [dirArg, ...rest] = process.argv.slice(2);
if (!dirArg || !existsSync(join(dirArg, 'package.json'))) {
  console.error('usage: vitest.mjs <workspace dir> [related <files...> | <filters...>] [--coverage]');
  process.exit(64);
}
const dir = resolve(dirArg);
const out = mkdtempSync(join(tmpdir(), 'visin-vitest-'));
const report = join(out, 'report.json');
const args = rest[0] === 'related' ? ['related', ...rest.slice(1), '--run'] : ['run', ...rest];
args.push('--reporter=dot', '--reporter=json', `--outputFile.json=${report}`);

const run = spawnSync('npx', ['vitest', ...args], { cwd: dir, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const plain = (text) => String(text ?? '').replace(/\x1b\[[0-9;]*m/g, '');
// The message and the stack frames in the project's own code; Vitest's and Node's frames say nothing about the bug.
const brief = (text, lines) =>
  plain(text)
    .trim()
    .split('\n')
    .filter((line) => !/^\s+at .*(node_modules\/|node:internal|<anonymous>)/.test(line))
    .slice(0, lines)
    .join('\n')
    .replaceAll(`${dir}/`, '');
const output = plain(run.stdout) + plain(run.stderr);

let result = null;
try {
  result = JSON.parse(readFileSync(report, 'utf8'));
} catch {
  result = null;
} finally {
  rmSync(out, { recursive: true, force: true });
}

const name = relative(process.cwd(), dir) || '.';
if (!result) {
  console.log(`${name}: Vitest wrote no report (exit ${run.status}). Last lines:`);
  console.log(output.trim().split('\n').slice(-30).join('\n'));
  process.exit(run.status ?? 1);
}

const failedFiles = result.testResults.filter((file) => file.status === 'failed');
console.log(
  `${name}: ${result.numPassedTests} passed, ${result.numFailedTests} failed, ${result.numPendingTests} skipped ` +
    `(${result.numTotalTests} tests in ${result.testResults.length} files)`
);
for (const file of failedFiles) {
  const path = relative(dir, file.name);
  const failures = file.assertionResults.filter((test) => test.status === 'failed');
  // A file that fails without a failed test did not load (an import, syntax or setup error).
  if (!failures.length) {
    console.log(`\n✖ ${path}: the file failed to run`);
    console.log(brief(file.message, 15));
  }
  for (const test of failures.slice(0, 10)) {
    const where = test.location ? `:${test.location.line}` : '';
    console.log(`\n✖ ${path}${where} › ${test.fullName}`);
    console.log(brief(test.failureMessages?.[0], 12));
  }
  if (failures.length > 10) console.log(`\n… and ${failures.length - 10} more in ${path}`);
}
// Coverage floors and other run-level errors appear only in the console output.
const thresholds = output.split('\n').filter((line) => /coverage.*threshold|does not meet/i.test(line));
if (thresholds.length) console.log(`\nCoverage:\n${thresholds.slice(0, 15).join('\n')}`);
if (run.status !== 0 && !failedFiles.length && !thresholds.length) {
  console.log(`\nExit ${run.status} with no failed test. Last lines:`);
  console.log(output.trim().split('\n').slice(-20).join('\n'));
}
process.exit(run.status ?? 1);
