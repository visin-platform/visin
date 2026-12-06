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
import { createDiscoveryRoutes } from '../../routes/discoveryRoutes';
import { createConversationRoutes } from '../../routes/conversationRoutes';
import { createMembershipRoutes } from '../../routes/membershipRoutes';
import { createMessageRoutes } from '../../routes/messageRoutes';
import { createAttachmentRoutes } from '../../routes/attachmentRoutes';
import { createPushRoutes } from '../../routes/pushRoutes';
import { createCallRoutes } from '../../routes/callRoutes';
import { createRunRoutes } from '../../routes/runRoutes';
import { createStreamRoutes } from '../../routes/streamRoutes';
import { createInternalRoutes } from '../../routes/internalRoutes';
import { createAssistantInternalRoutes } from '../../routes/assistantInternalRoutes';
import { createChatRateLimits } from '../../routes/rateLimits';
import * as attachmentSchemas from '../../validation/attachmentSchemas';
import * as callSchemas from '../../validation/callSchemas';
import * as conversationSchemas from '../../validation/conversationSchemas';
import * as internalAssistantSchemas from '../../validation/internalAssistantSchemas';
import * as messageSchemas from '../../validation/messageSchemas';
import * as pushSchemas from '../../validation/pushSchemas';
import * as runAlertSchemas from '../../validation/runAlertSchemas';

/**
 * `docs/openapi.yml` checked against the routes the app really mounts.
 *
 * Request bodies and query parameters that a route checks with `validateRequest` are never typed into the spec by hand:
 * they `$ref` JSON Schema generated from the Zod schemas, in `docs/generated/request-schemas.json`. When a schema
 * changes, run `npm run docs:generate` and commit the file.
 */

const DOCS_DIR = path.join(__dirname, '../../../docs');
const limits = createChatRateLimits();
const routes = collectRoutes(
  [
    { path: '', router: createInternalRoutes() },
    { path: '', router: createAssistantInternalRoutes() },
    { path: '', router: createDiscoveryRoutes(limits) },
    { path: '', router: createConversationRoutes(limits) },
    { path: '', router: createMembershipRoutes(limits) },
    { path: '', router: createMessageRoutes(limits) },
    { path: '', router: createAttachmentRoutes(limits) },
    { path: '', router: createPushRoutes(limits) },
    { path: '', router: createCallRoutes(limits) },
    { path: '', router: createRunRoutes() },
    { path: '', router: createStreamRoutes() }
  ],
  { specBase: '' }
);

const nameOf = schemaNamer([
  attachmentSchemas,
  callSchemas,
  conversationSchemas,
  internalAssistantSchemas,
  messageSchemas,
  pushSchemas,
  runAlertSchemas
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
