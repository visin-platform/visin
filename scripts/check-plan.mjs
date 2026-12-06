#!/usr/bin/env node
/**
 * Plan the checks for the current change, per AGENTS.md "Before finishing a change":
 *   node scripts/check-plan.mjs              # uncommitted work (staged, unstaged, untracked)
 *   node scripts/check-plan.mjs --base main  # plus what is committed since main
 * Prints the commands in the order to run them, one at a time, from the repo root. Decides nothing it can't see:
 * where it guesses (a widely imported module, a lib consumer using what changed), it says what it saw.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, extname, join, relative } from 'node:path';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
process.chdir(root);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);

const baseIndex = process.argv.indexOf('--base');
const base = baseIndex > 0 ? process.argv[baseIndex + 1] : null;
const changed = [
  ...new Set([
    ...git('diff', '--name-only', 'HEAD'),
    ...git('ls-files', '--others', '--exclude-standard'),
    ...(base ? git('diff', '--name-only', `${base}...HEAD`) : [])
  ])
];

const WIDE_IMPORTERS = 15;
const workspaces = ['apps/backend', 'apps/frontend', 'libs'].flatMap((group) =>
  readdirSync(group, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(group, entry.name, 'package.json')))
    .map((entry) => {
      const dir = join(group, entry.name);
      const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
      return { dir, name: pkg.name, pkg, scripts: pkg.scripts ?? {}, files: [], reasons: [] };
    })
);
const byDir = (file) => workspaces.find((ws) => file.startsWith(`${ws.dir}/`));
const isDoc = (file) => ['.md', '.mdx'].includes(extname(file));
const isCode = (file) => ['.ts', '.tsx', '.js', '.mjs', '.mts', '.jsx'].includes(extname(file));
const isTest = (file) => /(__tests__|\.test\.|\/e2e\/)/.test(file);
const fullTrigger = (rel) =>
  /^(package\.json|package-lock\.json|tsconfig[^/]*\.json|Dockerfile|vite\.config\.[mc]?ts|vitest\.config\.[mc]?ts|[^/]*\.config\.[mc]?[jt]s)$/.test(
    rel
  );

function importers(ws, rel) {
  let stem = basename(rel, extname(rel));
  if (stem === 'index') stem = basename(dirname(rel));
  try {
    return git('grep', '-l', '-E', `from ['"][^'"]*/${stem}(\\.js)?['"]`, '--', `${ws.dir}/src`).length;
  } catch {
    return 0;
  }
}

const notes = [];
const repo = [];
for (const file of changed) {
  const ws = byDir(file);
  if (!ws) {
    if (/^scripts\/oxlint-visin/.test(file)) repo.push('lint-plugin');
    else if (file === 'scripts/architecture-diagrams.mjs') repo.push('diagrams');
    else if (/^scripts\/.*\.mjs$/.test(file) && existsSync(file.replace(/\.mjs$/, '.test.mjs')))
      repo.push(`test:${file}`);
    else if (/^scripts\/.*\.test\.mjs$/.test(file)) repo.push(`test:${file}`);
    else if (/^\.claude\/hooks\//.test(file)) repo.push('hooks');
    else if (file === 'package.json' || file === 'package-lock.json')
      notes.push(
        'Root package.json or lockfile changed: CI runs every workspace. Typecheck the ones the change affects.'
      );
    continue;
  }
  if (isDoc(file)) continue;
  const rel = relative(ws.dir, file);
  ws.files.push(rel);
  if (rel === '.oxlintrc.json') ws.lintConfig = true;
  else if (fullTrigger(rel)) ws.reasons.push(`${rel} is config or dependencies`);
  else if (isCode(file) && !isTest(file) && rel.startsWith('src/') && existsSync(file)) {
    const count = importers(ws, rel);
    if (count >= WIDE_IMPORTERS) ws.reasons.push(`${rel} is imported by ${count} files`);
  }
}

const touched = workspaces.filter((ws) => ws.files.length);
// A lib counts as changed for its consumers only when what it ships changes, not its tests or lint config.
const ships = (ws) => ws.reasons.length || ws.files.some((f) => f.startsWith('src/') && isCode(f) && !isTest(f));
const libs = touched.filter((ws) => ws.dir.startsWith('libs/') && ships(ws));
const lintOnly = (ws) => ws.files.every((f) => f === '.oxlintrc.json');
function has(word, dir) {
  try {
    return git('grep', '-l', '-w', word, '--', dir).length > 0;
  } catch {
    return false; // git grep exits 1 when nothing matches
  }
}
const steps = [];
const leftToCi = [];
const add = (command, why, heavy = false) => steps.push({ command, why, heavy });
const npm = (ws, script, extra = '') => `npm run ${script} --workspace=${ws.name}${extra}`;
// Tests go through the runner beside this file: totals and failures only, so nothing is cut off.
const vitest = (ws, args = '') => `node scripts/test-brief.mjs ${ws.dir}${args ? ` ${args}` : ''}`;

function fullList(ws, why) {
  add(npm(ws, 'lint'), why);
  add(npm(ws, 'typecheck'), why);
  add(vitest(ws, '--coverage'), why, true);
  if (ws.scripts.build) add(npm(ws, 'build'), why, true);
  if (ws.scripts['test:e2e'] && existsSync(join(ws.dir, 'e2e'))) add(npm(ws, 'test:e2e'), why, true);
}

function exportedNames(ws) {
  const names = new Set();
  for (const rel of ws.files.filter((f) => f.startsWith('src/') && isCode(f) && !isTest(f))) {
    const path = join(ws.dir, rel);
    if (!existsSync(path)) continue;
    const source = readFileSync(path, 'utf8');
    for (const m of source.matchAll(
      /export\s+(?:default\s+)?(?:async\s+)?(?:const|let|function|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g
    ))
      names.add(m[1]);
  }
  return [...names];
}

// Libs first: rebuild before any consumer is checked, since consumers resolve the lib through dist/.
for (const lib of libs) {
  fullList(lib, 'a lib gets the full list');
  const names = exportedNames(lib);
  for (const consumer of workspaces.filter(
    (ws) => ws.pkg.dependencies?.[lib.name] || ws.pkg.devDependencies?.[lib.name]
  )) {
    if (consumer.files.length) continue; // checked as a changed workspace below
    const uses = names.filter((n) => has(n, `${consumer.dir}/src`));
    if (uses.length) {
      const why = `uses ${lib.name}'s ${uses.slice(0, 4).join(', ')}${uses.length > 4 ? '…' : ''}`;
      add(npm(consumer, 'lint'), why);
      add(npm(consumer, 'typecheck'), why);
      add(vitest(consumer), why, true);
      add(npm(consumer, 'build'), why, true);
    } else {
      add(npm(consumer, 'typecheck'), `depends on ${lib.name}`);
      add(npm(consumer, 'build'), `depends on ${lib.name}`, true);
    }
    leftToCi.push(`${consumer.name}: coverage floors, e2e`);
  }
}

for (const ws of touched.filter((w) => !libs.includes(w))) {
  if (lintOnly(ws)) {
    add(npm(ws, 'lint'), 'only its lint config changed');
    continue;
  }
  if (ws.reasons.length) {
    fullList(ws, ws.reasons.join('; '));
    continue;
  }
  add(npm(ws, 'lint'), 'default tier');
  add(npm(ws, 'typecheck'), 'default tier');
  const related = ws.files.filter((f) => isCode(f) && !f.startsWith('e2e/') && existsSync(join(ws.dir, f)));
  if (related.length) add(vitest(ws, `related ${related.join(' ')}`), 'tests the change can affect');
  leftToCi.push(`${ws.name}: coverage, build${ws.scripts['test:e2e'] ? ', e2e' : ''}`);
}

// API specs: the generated schemas and the published copies must follow a spec or route change.
for (const ws of touched) {
  const spec = join(ws.dir, 'docs', 'openapi.yml');
  if (!existsSync(spec)) continue;
  const specChanged = ws.files.includes('docs/openapi.yml');
  const apiChanged = ws.files.some((f) => /^src\/(routes|validation|controllers)\//.test(f) && !isTest(f));
  if (apiChanged && !specChanged)
    notes.push(
      `${ws.name}: routes, validation or controllers changed but docs/openapi.yml did not. If the API changed, update the spec (AGENTS.md, "API docs").`
    );
  if (specChanged || apiChanged) {
    if (ws.scripts['docs:generate']) add(npm(ws, 'docs:generate'), 'request schemas from Zod');
    add('npm run openapi:bundle', 'published spec copies');
    if (ws.name === 'vision-service') add('npm run openapi:types', "vision-front's generated API types");
  }
}

if (repo.includes('lint-plugin')) {
  add('node --test scripts/oxlint-visin.test.mjs', 'the lint plugin changed');
  for (const ws of workspaces.filter(
    (w) =>
      existsSync(join(w.dir, '.oxlintrc.json')) &&
      readFileSync(join(w.dir, '.oxlintrc.json'), 'utf8').includes('oxlint-visin')
  ))
    add(npm(ws, 'lint'), 'loads the lint plugin');
}
if (repo.includes('hooks')) add('node --test .claude/hooks/*.test.mjs', 'agent hooks changed');
if (repo.includes('diagrams')) add('npm run diagrams', 'redraw, then look at the SVGs');
for (const entry of new Set(repo.filter((r) => r.startsWith('test:')))) {
  const file = entry.slice(5);
  add(`node --test ${file.endsWith('.test.mjs') ? file : file.replace(/\.mjs$/, '.test.mjs')}`, 'script changed');
}

const unique = steps.filter((s, i) => steps.findIndex((t) => t.command === s.command) === i);
// Spec steps run after the workspace checks; check:repo always runs last.
unique.sort(
  (a, b) => Number(/openapi|docs:generate/.test(a.command)) - Number(/openapi|docs:generate/.test(b.command))
);
unique.push({ command: 'npm run check:repo', why: 'repo-wide CI checks, every change', heavy: false });

console.log(`Changed: ${changed.length} file(s)${base ? ` (since ${base}, plus uncommitted)` : ' (uncommitted)'}`);
console.log(
  `Workspaces: ${touched.map((w) => w.name + (w.reasons.length || libs.includes(w) ? ' [full]' : lintOnly(w) ? ' [lint]' : '')).join(', ') || 'none'}`
);
if (unique.some((s) => s.heavy)) console.log('Heavy steps are marked: say so to the user before starting them.');
console.log('\nRun one at a time, in this order:');
unique.forEach((s, i) =>
  console.log(`${String(i + 1).padStart(2)}. ${s.command}${s.heavy ? '   # heavy' : ''}\n      ${s.why}`)
);
if (leftToCi.length) console.log(`\nLeft to CI (report as not run): ${[...new Set(leftToCi)].join('; ')}`);
if (notes.length) console.log(`\nNotes:\n${notes.map((n) => `- ${n}`).join('\n')}`);
