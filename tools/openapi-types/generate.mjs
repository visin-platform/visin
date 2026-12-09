#!/usr/bin/env node
/**
 * Types for the consumers of an API spec, written from its `docs/openapi.yml`.
 *
 *   npm run openapi:types          # write them
 *   npm run openapi:types:check    # fail if a committed copy is stale
 *
 * The output is committed: a front's Docker build sees only its own directory, so it cannot read a service's spec.
 * A field is optional in these types unless the spec lists it as `required`, so tighten the spec before replacing a
 * hand-written type with a generated one.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');

const TARGETS = [
  {
    spec: 'apps/backend/vision-service/docs/openapi.yml',
    out: 'apps/frontend/vision-front/src/types/generated/visionApi.d.ts'
  },
  {
    spec: 'apps/backend/vision-service/docs/openapi.yml',
    out: 'apps/frontend/shell-front/src/types/generated/visionApi.d.ts'
  },
  {
    spec: 'apps/backend/label-service/docs/openapi.yml',
    out: 'apps/frontend/label-front/src/types/generated/labelApi.d.ts'
  }
];

// The tool is outside the workspaces, so the root's `npm ci` does not install it.
if (!existsSync(join(HERE, 'node_modules'))) {
  execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: HERE, stdio: 'inherit' });
}
const { default: openapiTS, astToString } = await import('openapi-typescript');

const check = process.argv.includes('--check');
for (const { spec, out } of TARGETS) {
  // `type: object` with no listed properties means "any object", not "no properties".
  const ast = await openapiTS(pathToFileURL(join(ROOT, spec)), { emptyObjectsUnknown: true });
  const content = `// Generated from ${spec} by tools/openapi-types. Do not edit: run \`npm run openapi:types\`.\n\n${astToString(ast)}`;
  const target = join(ROOT, out);
  if (!check) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
    console.log(`  wrote ${out}`);
  } else if (existsSync(target) && readFileSync(target, 'utf8') === content) {
    console.log(`  ${out}: up to date`);
  } else {
    console.error(`  ${out} is stale; run npm run openapi:types`);
    process.exitCode = 1;
  }
}
