#!/usr/bin/env node
/**
 * Send a made-up training run to Visin, slowly enough to watch it arrive (the quickstart's "Watch a run as it goes").
 * Needs only Node 18+ and the two lines a pipeline key's dialog shows:
 *
 *   export VISIN_URL=http://localhost:4010
 *   export VISIN_TOKEN=vsn_live_…
 *   node scripts/demo-run.mjs --epochs 40 --delay 2
 *
 * Options: --epochs N (20), --delay SECONDS between epochs (0), --overfit (train past the best epoch),
 * --seed N (the same numbers every time), --name NAME.
 * scripts/dev-seed.mjs imports `sendRun` to fill a local stack with runs.
 */
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Small seeded generator (mulberry32), so --seed repeats a run exactly. */
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One epoch's made-up results: losses that fall, an IoU that rises, and a few classes, the shape a real run sends. */
export function epochResults(epoch, epochs, { overfit = false, rand = Math.random } = {}) {
  const noise = (size) => (rand() - 0.5) * size;
  const progress = 1 - Math.exp(-epoch / Math.max(3, epochs / 4));
  const trainLoss = 1.2 * (1 - progress) + 0.08 + noise(0.02);
  // Overfitting: validation stops improving halfway, then gets worse while training keeps improving.
  const drift = overfit ? Math.max(0, epoch - epochs / 2) * 0.012 : 0;
  const valLoss = trainLoss + 0.06 + drift + noise(0.02);
  const miou = Math.min(0.95, 0.3 + 0.4 * progress - drift * 0.8 + noise(0.01));
  const classes = { road: 0.25, vehicle: 0.05, pedestrian: -0.12 };
  const perClass = Object.fromEntries(
    Object.entries(classes).map(([name, offset]) => [
      name,
      { iou: Math.max(0, Math.min(1, miou + offset + noise(0.03))) }
    ])
  );
  return {
    train: { loss: round(trainLoss) },
    val: { loss: round(valLoss), mean_iou: round(miou), ...mapValues(perClass, (c) => ({ iou: round(c.iou) })) }
  };
}

const round = (value) => Math.round(value * 10000) / 10000;
const mapValues = (object, fn) => Object.fromEntries(Object.entries(object).map(([k, v]) => [k, fn(v)]));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(url, token, method, path, body) {
  const response = await fetch(`${url}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000)
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${path} answered ${response.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

/** Start a run, send its epochs, and mark it finished. Returns the training's id. */
export async function sendRun({
  url,
  token,
  name = 'demo-run',
  epochs = 20,
  delay = 0,
  overfit = false,
  seed,
  log = () => {}
}) {
  const rand = seed === undefined ? Math.random : random(seed);
  const uuid = randomUUID();
  const created = await call(url, token, 'POST', '/api/trainings', { uuid, name, status: 'running' });
  const id = created.data?._id;
  log(`Started ${name} (${id}), ${epochs} epochs`);
  for (let epoch = 1; epoch <= epochs; epoch++) {
    const results = epochResults(epoch, epochs, { overfit, rand });
    await call(url, token, 'POST', '/api/epochs/upload', { training_uuid: uuid, epoch, results });
    log(`  epoch ${epoch}: val loss ${results.val.loss}, mean IoU ${results.val.mean_iou}`);
    if (delay > 0 && epoch < epochs) await sleep(delay * 1000);
  }
  await call(url, token, 'PUT', `/api/trainings/${id}`, { status: 'completed' });
  log(`Finished ${name}`);
  return id;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values } = parseArgs({
    options: {
      epochs: { type: 'string', default: '20' },
      delay: { type: 'string', default: '0' },
      overfit: { type: 'boolean', default: false },
      seed: { type: 'string' },
      name: { type: 'string', default: 'demo-run' }
    }
  });
  const { VISIN_URL: url, VISIN_TOKEN: token } = process.env;
  if (!url || !token) {
    console.error("Set VISIN_URL and VISIN_TOKEN first: the two lines a pipeline key's dialog shows.");
    process.exit(64);
  }
  try {
    await sendRun({
      url: url.replace(/\/+$/, ''),
      token,
      name: values.name,
      epochs: Number(values.epochs),
      delay: Number(values.delay),
      overfit: values.overfit,
      seed: values.seed === undefined ? undefined : Number(values.seed),
      log: console.log
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
