import { logger } from '@visin/backend-core';
import { assistantSettings } from '../settings';
import { claimGuestRun, runGuestTurn } from '../guestTurn';
import { listen, pollDelay } from '../wakeBus';
import { claim } from './claim';
import { housekeeping, reason } from './housekeeping';
import { runTurn } from './turn';

/**
 * Analyses one process runs at once. A turn can take minutes, so one at a time would
 * leave every other user's question waiting behind it.
 */
const MAX_CONCURRENT_RUNS = 4;
/**
 * Visitors' questions run beside those, and are bounded by their own admission (two at once, deployment-wide), so
 * this is a ceiling for one process and not what limits them.
 */
const MAX_CONCURRENT_GUEST = 2;
/** How often the worker looks for work, and how often it does while wake signals reach this replica. */
const TICK_MS = 1000;
const SIGNALLED_TICK_MS = 5000;
/** How long an aborted turn gets to record that it failed before the process exits. */
const ABORT_SETTLE_MS = 5000;

// One worker per service process. A database lease protects claims across replicas.
// Expired work fails visibly rather than automatically repeating a potentially billed provider call.
export function startWorker() {
  let busy = false;
  // Set when the process is stopping: what is running finishes, and nothing new is claimed.
  let draining = false;
  const controllers = new Map<string, AbortController>();
  const active = new Set<string>();
  const guestActive = new Set<string>();
  const inFlight = new Set<Promise<void>>();

  /**
   * Housekeeping, then claims runs up to the concurrency limit. Resolves once the runs it
   * started have finished, but the next tick does not wait for them: a long analysis
   * never holds up publishing, lease expiry or other users' questions.
   */
  const tick = async () => {
    if (busy) return;
    busy = true;
    const started: Promise<void>[] = [];
    try {
      // Housekeeping that fails (chat away, say) must not stop questions being answered: visitors' turns do not
      // need chat at all, and an answer finished now is published by a later look.
      await housekeeping().catch((error: unknown) => logger.error('Vivi housekeeping failed', { error: reason(error) }));
      if ((await assistantSettings()).enabled) {
        while (!draining && active.size < MAX_CONCURRENT_RUNS) {
          const claimed = await claim();
          if (!claimed) break;
          const id = claimed.run.id;
          active.add(id);
          const finished: Promise<void> = runTurn(claimed, controllers)
            .catch((error: unknown) => {
              logger.error('Chat analysis failed', {
                error: error instanceof Error ? error.message : 'Unknown failure'
              });
            })
            .finally(() => {
              active.delete(id);
              inFlight.delete(finished);
            });
          inFlight.add(finished);
          started.push(finished);
        }
      }
      // A visitor's question is answered whether or not signed-in analysis is switched on: guest Vivi has its own
      // switch, which the run checks itself.
      while (!draining && guestActive.size < MAX_CONCURRENT_GUEST) {
        const claimed = await claimGuestRun();
        if (!claimed) break;
        const id = String(claimed._id);
        guestActive.add(id);
        const controller = new AbortController();
        controllers.set(`guest:${id}`, controller);
        const finished: Promise<void> = runGuestTurn(claimed, controller)
          .catch((error: unknown) => {
            logger.error('Guest question failed', { error: error instanceof Error ? error.message : 'Unknown failure' });
          })
          .finally(() => {
            guestActive.delete(id);
            controllers.delete(`guest:${id}`);
            inFlight.delete(finished);
          });
        inFlight.add(finished);
        started.push(finished);
      }
    } catch (error) {
      logger.error('Chat worker failed', { error: error instanceof Error ? error.message : 'Unknown failure' });
    } finally {
      busy = false;
    }
    // Before the runs are awaited, which can take minutes: the next look must not wait for them.
    schedule(woken ? 0 : active.size + guestActive.size > 0 ? TICK_MS : pollDelay(TICK_MS, SIGNALLED_TICK_MS));
    woken = false;
    await Promise.all(started);
  };
  // The next look is a timeout, not an interval, so a signal can bring it forward. A signal means a question may
  // be waiting (or an answer to publish); the poll is what finds work when a signal never arrived.
  let timer: NodeJS.Timeout | undefined;
  let stopped = false;
  const schedule = (delay: number) => {
    if (stopped) return;
    clearTimeout(timer);
    timer = setTimeout(() => void tick(), delay);
  };
  // A signal that arrives during a look is remembered: that look ends by scheduling the next one straight away.
  let woken = false;
  const unwatch = listen('worker', () => {
    if (busy) woken = true;
    else schedule(0);
  });
  schedule(TICK_MS);

  const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms).unref());
  const settle = async (until: number) => {
    while ((busy || inFlight.size) && Date.now() < until)
      await Promise.race([Promise.allSettled([...inFlight]), pause(200)]);
  };

  /**
   * A stop that lets work finish. Nothing new is claimed; turns already running get up to `timeoutMs` to end,
   * and are aborted after that (they then fail visibly, like any other interrupted turn). Whatever finished in
   * the meantime is published before this returns, so its answer does not wait for the next worker to start.
   */
  const drain = async (timeoutMs: number) => {
    draining = true;
    stopped = true;
    clearTimeout(timer);
    unwatch();
    await settle(Date.now() + timeoutMs);
    if (inFlight.size) {
      logger.warn('Stopping Vivi turns that did not finish in time', { turns: inFlight.size });
      controllers.forEach((c) => c.abort());
      await settle(Date.now() + ABORT_SETTLE_MS);
    }
    await housekeeping().catch((error: unknown) =>
      logger.warn('Final housekeeping failed', { error: error instanceof Error ? error.message : 'unknown' })
    );
  };

  return Object.assign(
    () => {
      stopped = true;
      clearTimeout(timer);
      unwatch();
      controllers.forEach((c) => c.abort());
    },
    { tick, drain }
  );
}
