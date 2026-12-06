import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import {
  GENERATED_SCHEMAS,
  buildRequestSchemas,
  collectRoutes,
  loadSpec,
  schemaNamer,
  specProblems
} from '@visin/backend-core/openapi-testing';
import { createAdminControlRoutes } from '../../routes/adminControlRoutes';
import { createAssistantRoutes } from '../../routes/assistantRoutes';
import { createAssistantAdminRoutes } from '../../routes/assistantAdminRoutes';
import { createSharedAssistantRoutes } from '../../routes/sharedAssistantRoutes';
import { createRunRoutes } from '../../routes/runRoutes';
import { createScreenRoutes } from '../../routes/screenRoutes';
import { createFindingRoutes } from '../../routes/findingRoutes';
import { createInternalRoutes } from '../../routes/internalRoutes';
import { createGuestRoutes } from '../../routes/guestRoutes';
import { createAssistantRateLimits } from '../../routes/rateLimits';
import * as adminControlSchemas from '../../validation/adminControlSchemas';
import * as assistantAdminSchemas from '../../validation/assistantAdminSchemas';
import * as assistantSchemas from '../../validation/assistantSchemas';
import * as findingSchemas from '../../validation/findingSchemas';
import * as internalSchemas from '../../validation/internalSchemas';
import * as screenSchemas from '../../services/screen';

/**
 * `docs/openapi.yml` checked against the routes the app really mounts.
 *
 * Request bodies and query parameters that a route checks with `validateRequest` are never typed into the spec by hand:
 * they `$ref` JSON Schema generated from the Zod schemas, in `docs/generated/request-schemas.json`. When a schema
 * changes, run `npm run docs:generate` and commit the file.
 */

const DOCS_DIR = path.join(__dirname, '../../../docs');
const limits = createAssistantRateLimits();
const routes = collectRoutes(
  [
    { path: '', router: createInternalRoutes() },
    { path: '', router: createAdminControlRoutes() },
    { path: '', router: createAssistantRoutes(limits) },
    { path: '', router: createAssistantAdminRoutes(limits) },
    { path: '', router: createSharedAssistantRoutes(limits) },
    { path: '', router: createRunRoutes(limits) },
    { path: '', router: createScreenRoutes(limits) },
    { path: '', router: createFindingRoutes(limits) },
    { path: '/guest', router: createGuestRoutes() }
  ],
  { specBase: '' }
);

const nameOf = schemaNamer([
  adminControlSchemas,
  assistantAdminSchemas,
  assistantSchemas,
  findingSchemas,
  internalSchemas,
  screenSchemas
]);
const requestSchemas = buildRequestSchemas(routes, nameOf);

if (process.env.UPDATE_OPENAPI_SCHEMAS) {
  mkdirSync(path.join(DOCS_DIR, 'generated'), { recursive: true });
  writeFileSync(path.join(DOCS_DIR, GENERATED_SCHEMAS), JSON.stringify(requestSchemas, null, 2) + '\n');
}

const { spec } = loadSpec(DOCS_DIR);
const problems = specProblems({ spec, routes, generated: requestSchemas, nameOf });

describe('docs/openapi.yml', () => {
  it(`has an up-to-date ${GENERATED_SCHEMAS} (npm run docs:generate)`, () => {
    const file = path.join(DOCS_DIR, GENERATED_SCHEMAS);
    expect(existsSync(file)).toBe(true);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(requestSchemas);
  });

  it('documents every route the app mounts', () => {
    expect(problems.undocumented).toEqual([]);
  });

  it('documents no route that the app does not mount', () => {
    expect(problems.stale).toEqual([]);
  });

  it('takes the bodies and parameters each route validates', () => {
    expect(problems.requests).toEqual([]);
  });

  it('has no $ref that points nowhere', () => {
    expect(problems.refs).toEqual([]);
  });
});
