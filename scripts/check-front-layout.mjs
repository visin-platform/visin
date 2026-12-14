#!/usr/bin/env node

// Check front layout, query boundaries and consistency of the WCAG tags used in tests.
// The layout is described in apps/frontend/CLAUDE.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FRONTS = join(ROOT, 'apps/frontend');
const CORE_AXE = join(ROOT, 'libs/frontend-core/src/testing/index.ts');

const FILES = new Set(['main.tsx', 'App.tsx', 'App.test.tsx', 'vite-env.d.ts', 'index.css']);
const FOLDERS = new Set([
  'calls',
  'components',
  'config',
  'contexts',
  'federation',
  'hooks',
  'pages',
  'queries',
  'routes',
  'services',
  'test',
  'types',
  'utils'
]);
// Folders that hold one feature's own components, hooks and helpers, in the front that has the feature.
const FEATURES = {
  'chat-front': ['appearance'],
  'label-front': ['editor', 'localModel'],
  'landing-front': ['docs'],
  'vision-front': ['costing', 'providers', 'taxonomy']
};

const REACT_QUERY = /import\s+\{([^}]*)\}\s+from\s+'@tanstack\/react-query'/g;
// Reading, writing and touching the cache; a component gets all three from a hook in queries/.
const QUERY_HOOKS = new Set([
  'useQuery',
  'useMutation',
  'useInfiniteQuery',
  'useQueries',
  'useSuspenseQuery',
  'useQueryClient'
]);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const errors = [];
const wcagTags = (source) => [...new Set(source.match(/'wcag2(?:[12])?aa?'/g))].sort().join(', ');
const componentTestTags = wcagTags(readFileSync(CORE_AXE, 'utf8'));
if (!componentTestTags) errors.push(`${relative(ROOT, CORE_AXE)}: WCAG tags are missing`);

for (const front of readdirSync(FRONTS)) {
  const src = join(FRONTS, front, 'src');
  let entries;
  try {
    entries = readdirSync(src);
  } catch {
    continue; // CLAUDE.md and other plain files
  }
  const browserAxe = join(FRONTS, front, 'e2e/axe.ts');
  if (wcagTags(readFileSync(browserAxe, 'utf8')) !== componentTestTags) {
    errors.push(`${relative(ROOT, browserAxe)}: WCAG tags must match the Core testing helper`);
  }
  for (const entry of entries) {
    const isFolder = statSync(join(src, entry)).isDirectory();
    const allowed = isFolder ? FOLDERS.has(entry) || (FEATURES[front] ?? []).includes(entry) : FILES.has(entry);
    if (!allowed) errors.push(`apps/frontend/${front}/src/${entry}: not part of the front layout`);
  }
  for (const path of walk(src)) {
    const inside = relative(src, path);
    if (!/\.tsx?$/.test(inside) || /\.test\.|(^|\/)(test|__tests__|queries)\//.test(inside)) continue;
    // A feature folder keeps its own hooks beside its components.
    if ((FEATURES[front] ?? []).includes(inside.split('/')[0]) && /(^|\/)use[A-Z]\w*\.tsx?$/.test(inside)) continue;
    const calls = [...readFileSync(path, 'utf8').matchAll(REACT_QUERY)].some((match) =>
      match[1].split(',').some((name) => QUERY_HOOKS.has(name.trim()))
    );
    if (calls) errors.push(`${relative(ROOT, path)}: calls React Query itself; put the hook in src/queries/`);
  }
}

if (errors.length > 0) {
  console.error(errors.sort().join('\n'));
  process.exit(1);
}
console.log('Front layout is consistent.');
