#!/usr/bin/env node
/**
 * Start only the part of the stack you are working on, with hot reload, instead of all eighteen apps:
 *
 *   npm run dev:app -- vision          # auth, file, group and vision services; the shell and vision-front
 *   npm run dev:app -- label chat      # areas combine
 *   npm run dev:app -- --list          # what each area starts
 *
 * MongoDB (and Redis for datasets) come from `docker compose up -d mongodb redis`. A remote the shell can't reach
 * shows its retry panel, so a page outside the areas you started says so instead of breaking.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AREAS = {
  vision: ['auth-service', 'file-service', 'group-service', 'vision-service', 'shell-front', 'vision-front'],
  label: [
    'auth-service',
    'file-service',
    'group-service',
    'dataset-service',
    'label-service',
    'shell-front',
    'label-front'
  ],
  datasets: [
    'auth-service',
    'file-service',
    'group-service',
    'dataset-service',
    'vision-service',
    'shell-front',
    'vision-front'
  ],
  chat: [
    'auth-service',
    'file-service',
    'group-service',
    'chat-service',
    'assistant-service',
    'shell-front',
    'chat-front'
  ],
  account: ['auth-service', 'file-service', 'group-service', 'shell-front', 'account-front'],
  admin: ['auth-service', 'admin-service', 'admin-front'],
  mcp: ['auth-service', 'group-service', 'vision-service', 'dataset-service', 'mcp-service'],
  landing: ['landing-front']
};

const args = process.argv.slice(2);
if (!args.length || args.includes('--list') || args.includes('--help')) {
  console.log('npm run dev:app -- <area> [<area> …]   (npm run dev starts everything)\n');
  for (const [area, workspaces] of Object.entries(AREAS)) console.log(`  ${area.padEnd(9)} ${workspaces.join(', ')}`);
  process.exit(args.length ? 0 : 64);
}
const unknown = args.filter((area) => !AREAS[area]);
if (unknown.length) {
  console.error(`Unknown area: ${unknown.join(', ')}. Areas: ${Object.keys(AREAS).join(', ')}`);
  process.exit(64);
}

const workspaces = [...new Set(args.flatMap((area) => AREAS[area]))];
const root = fileURLToPath(new URL('..', import.meta.url));
const concurrently = join(root, 'node_modules', '.bin', 'concurrently');
if (!existsSync(concurrently)) {
  console.error('Run npm install at the repo root first.');
  process.exit(1);
}
console.log(`Starting ${workspaces.join(', ')}`);
const child = spawn(
  concurrently,
  ['--names', workspaces.join(','), ...workspaces.map((ws) => `npm run dev --workspace=${ws}`)],
  { cwd: root, stdio: 'inherit' }
);
child.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
