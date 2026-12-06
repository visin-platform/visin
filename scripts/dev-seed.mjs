#!/usr/bin/env node
/**
 * Fill a local development stack with something to look at: two accounts and two projects with training runs.
 * Everything goes through the public API, the way a person and a training script would, so it keeps working as the
 * models change. Running it again adds nothing that is already there.
 *
 *   npm run dev:app -- vision      # in another terminal: auth, vision and the services and fronts they need
 *   npm run dev:seed
 *
 * It only talks to localhost: seed accounts with published passwords have no place on a real deployment.
 * AUTH_URL (default http://localhost:5001) and VISION_URL (default http://localhost:4010) point it elsewhere on this
 * machine.
 */
import { sendRun } from './demo-run.mjs';

const AUTH_URL = (process.env.AUTH_URL ?? 'http://localhost:5001').replace(/\/+$/, '');
const VISION_URL = (process.env.VISION_URL ?? 'http://localhost:4010').replace(/\/+$/, '');

// Published on purpose: they exist only on a developer's own machine.
const ADMIN = { email: 'admin@example.test', password: 'visin-dev-admin', firstName: 'Dev', lastName: 'Admin' };
const USER = { email: 'dev@example.test', password: 'visin-dev-user', firstName: 'Dev', lastName: 'User' };

const PROJECTS = [
  {
    name: 'Seed: street scenes',
    description: 'A public demo project from scripts/dev-seed.mjs.',
    visibility: 'public',
    runs: [
      { name: 'baseline', epochs: 30, seed: 1 },
      { name: 'longer-schedule', epochs: 45, seed: 2 },
      { name: 'overfits', epochs: 40, seed: 3, overfit: true }
    ]
  },
  {
    name: 'Seed: private experiments',
    description: 'A private project from scripts/dev-seed.mjs: only its owner sees it.',
    visibility: 'private',
    runs: [{ name: 'first-try', epochs: 20, seed: 4 }]
  }
];

for (const url of [AUTH_URL, VISION_URL]) {
  const { hostname } = new URL(url);
  if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname)) {
    console.error(`Refusing to seed ${url}: dev-seed only writes to a stack on this machine.`);
    process.exit(64);
  }
}

async function call(base, method, path, { token, body } = {}) {
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000)
    });
  } catch (error) {
    throw new Error(`${base} is not answering (${error.cause?.code ?? error.message}). Is the stack running?`);
  }
  const text = await response.text();
  try {
    return { status: response.status, data: text ? JSON.parse(text) : {} };
  } catch {
    throw new Error(
      `${method} ${base}${path} answered ${response.status} with something that isn't JSON: ${text.slice(0, 120)}`
    );
  }
}

/**
 * Sign in, or create the account (the very first one through setup, which makes it admin). auth-service allows ten
 * sign-in attempts per 15 minutes, so this makes as few as it can: setup and register already return a session.
 */
async function account(person, { first }) {
  const credentials = { email: person.email, password: person.password };
  const login = first ? null : await call(AUTH_URL, 'POST', '/auth/login', { body: credentials });
  if (login?.status === 200) return { token: login.data.token, created: false };
  if (login?.status === 429) throw new Error(RATE_LIMITED);

  const path = first ? '/auth/setup' : '/auth/register';
  const made = await call(AUTH_URL, 'POST', path, { body: person });
  if (made.status === 429) throw new Error(RATE_LIMITED);
  if (made.status === 409 && !first) {
    throw new Error(`${person.email} exists with another password. Sign in as it, or seed an empty database.`);
  }
  if (made.status !== 201) {
    throw new Error(`${path} for ${person.email} answered ${made.status}: ${JSON.stringify(made.data)}`);
  }
  return { token: made.data.token, created: true };
}

const RATE_LIMITED =
  "auth-service's sign-in limit (10 per 15 minutes) is used up. Wait, or restart auth-service, and run again.";

async function main() {
  const setup = await call(AUTH_URL, 'GET', '/auth/setup-status');
  const needsSetup = setup.data?.needsSetup === true;
  const admin = needsSetup ? await account(ADMIN, { first: true }) : null;
  const user = await account(USER, { first: false });

  const mine = await call(VISION_URL, 'GET', '/api/projects', { token: user.token });
  if (mine.status !== 200) throw new Error(`GET /api/projects answered ${mine.status}: ${JSON.stringify(mine.data)}`);
  const existing = new Map((mine.data.data ?? []).map((project) => [project.name, project]));

  for (const spec of PROJECTS) {
    let project = existing.get(spec.name);
    if (project) {
      console.log(`${spec.name}: already there, left as it is`);
      continue;
    }
    const created = await call(VISION_URL, 'POST', '/api/projects', {
      token: user.token,
      body: { name: spec.name, description: spec.description, visibility: spec.visibility }
    });
    if (created.status !== 201)
      throw new Error(`Creating ${spec.name} answered ${created.status}: ${JSON.stringify(created.data)}`);
    project = created.data.data;

    // Runs arrive the way a training script sends them: with a pipeline key limited to this project.
    const key = await call(AUTH_URL, 'POST', '/auth/api-keys', {
      token: user.token,
      body: { name: 'dev-seed', scopes: ['vision:read', 'vision:write'], projectId: project._id, expiresInDays: 30 }
    });
    if (key.status !== 201)
      throw new Error(`Creating a pipeline key answered ${key.status}: ${JSON.stringify(key.data)}`);
    for (const run of spec.runs) {
      await sendRun({ url: VISION_URL, token: key.data.data.token, ...run });
    }
    console.log(`${spec.name}: created, ${spec.visibility}, ${spec.runs.length} runs`);
  }

  console.log('\nSign in at http://localhost:3010 (the shell) with:');
  console.log(`  ${USER.email} / ${USER.password}   owns the seed projects${user.created ? ' (new)' : ''}`);
  if (admin) console.log(`  ${ADMIN.email} / ${ADMIN.password}   the first account, so an admin (new)`);
  else console.log(`  ${ADMIN.email} / ${ADMIN.password}   an admin, if the seed set up this database`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
