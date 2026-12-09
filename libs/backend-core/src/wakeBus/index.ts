import { errorMessage } from '../errors/errorMessage';
/**
 * Tells waiting loops that something they poll for has probably changed, so they look at once instead of at their next
 * poll. Purely an accelerator: every loop still polls the database, which is what keeps a lost signal, a restart or a
 * second replica correct. What a signal buys is that, when it can be trusted, the poll can be slow.
 *
 * Within one process a signal is delivered directly. Across replicas it needs Redis: optional, and nothing depends on
 * it. Without it, or while it is down, `reliable()` is false and callers keep their fast polling.
 *
 * A separate entry point (`@visin/backend-core/wake-bus`), so only a service that uses it needs `ioredis`.
 */
import { randomUUID } from 'crypto';
import Redis from 'ioredis';
import { logger } from '../logging/logger';

/**
 * The channel chat-service and assistant-service wake each other on, so both must name the same one. Topics:
 * `worker` (a question is waiting), `conv:<id>` (a conversation changed), `user:<id>` (a call event).
 */
export const CHAT_WAKE_CHANNEL = 'visin:chat:wake';

const MAX_TOPICS = 50;
const MAX_TOPIC_CHARS = 100;

export interface WakeBus {
  /** Calls `listener` when `topic` is signalled. Returns what stops it. */
  listen(topic: string, listener: () => void): () => void;
  /** Wakes the listeners of these topics here, and on the other replicas when Redis is connected. */
  notify(...topics: string[]): void;
  /** Whether signals from other replicas reach this one right now, so a slow poll loses nothing worth having. */
  reliable(): boolean;
  /** The delay before the next poll: the fast one unless signals can be trusted. */
  pollDelay(fastMs: number, slowMs: number): number;
  /** Connects to Redis when a URL is given (default `REDIS_URL`). A failure to connect is logged, never thrown. */
  start(url?: string): () => Promise<void>;
}

export function createWakeBus({ channel }: { channel: string }): WakeBus {
  const listeners = new Map<string, Set<() => void>>();
  const origin = randomUUID();
  let publisher: Redis | undefined;
  let subscriber: Redis | undefined;
  let subscribed = false;

  function deliver(topic: string): void {
    for (const listener of [...(listeners.get(topic) ?? [])]) {
      try {
        listener();
      } catch (error) {
        logger.warn('A wake listener failed', { error: errorMessage(error, 'unknown') });
      }
    }
  }

  const reliable = (): boolean => subscribed;

  return {
    listen(topic, listener) {
      let set = listeners.get(topic);
      if (!set) listeners.set(topic, (set = new Set()));
      set.add(listener);
      return () => {
        set.delete(listener);
        if (set.size === 0) listeners.delete(topic);
      };
    },

    notify(...topics) {
      if (!topics.length) return;
      for (const topic of topics) deliver(topic);
      publisher?.publish(channel, JSON.stringify({ o: origin, t: topics })).catch(() => undefined);
    },

    reliable,
    pollDelay: (fastMs, slowMs) => (reliable() ? slowMs : fastMs),

    start(url = process.env.REDIS_URL) {
      if (!url) return async () => undefined;
      let complained = false;
      const quiet = (role: string) => (error: Error) => {
        if (complained) return;
        complained = true;
        logger.warn('Redis is unreachable; falling back to polling', { channel, role, error: error.message });
      };
      // A publish that cannot be sent is dropped, not queued: the signal is worthless a few seconds late.
      publisher = new Redis(url, { maxRetriesPerRequest: 1, enableOfflineQueue: false, commandTimeout: 1000 });
      publisher.on('error', quiet('publisher'));
      const listening = (subscriber = new Redis(url, { maxRetriesPerRequest: null }));
      listening.on('error', quiet('subscriber'));
      listening.on('ready', () => {
        complained = false;
        listening
          .subscribe(channel)
          .then(() => {
            subscribed = true;
          })
          .catch(quiet('subscriber'));
      });
      listening.on('close', () => {
        subscribed = false;
      });
      listening.on('message', (_channel: string, raw: string) => {
        try {
          const message = JSON.parse(raw) as { o?: unknown; t?: unknown };
          if (message.o === origin || !Array.isArray(message.t)) return;
          for (const topic of message.t.slice(0, MAX_TOPICS))
            if (typeof topic === 'string' && topic.length <= MAX_TOPIC_CHARS) deliver(topic);
        } catch {
          // Not one of ours.
        }
      });
      return async () => {
        subscribed = false;
        const connections = [publisher, subscriber];
        publisher = subscriber = undefined;
        await Promise.all(connections.map((connection) => connection?.quit().catch(() => undefined)));
      };
    }
  };
}
