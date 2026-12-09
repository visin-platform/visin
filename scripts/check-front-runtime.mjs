#!/usr/bin/env node

// Every front serves itself with the same nginx.conf and docker-entrypoint.sh. Each image builds from its own folder,
// so each folder holds a copy; this checks the copies against scripts/front-runtime/, and --write updates them.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SHARED = join(ROOT, 'scripts/front-runtime');
const FRONTS = join(ROOT, 'apps/frontend');
const write = process.argv.includes('--write');
const errors = [];

for (const front of readdirSync(FRONTS)) {
  const dir = join(FRONTS, front);
  if (!existsSync(join(dir, 'package.json'))) continue;
  for (const file of readdirSync(SHARED)) {
    const wanted = readFileSync(join(SHARED, file), 'utf8');
    const copy = join(dir, file);
    if (existsSync(copy) && readFileSync(copy, 'utf8') === wanted) continue;
    if (write) writeFileSync(copy, wanted, { mode: 0o755 });
    else errors.push(`apps/frontend/${front}/${file}: differs from scripts/front-runtime/${file}`);
  }
  for (const file of ['config.keys', 'nginx.front.conf'])
    if (!existsSync(join(dir, file))) errors.push(`apps/frontend/${front}/${file}: missing`);
}

if (errors.length > 0) {
  console.error(`${errors.join('\n')}\nChange the shared file, then run: npm run front-runtime`);
  process.exit(1);
}
console.log('Front runtime files are the shared ones.');
