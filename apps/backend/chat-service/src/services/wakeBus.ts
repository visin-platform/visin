import { CHAT_WAKE_CHANNEL, createWakeBus } from '@visin/backend-core/wake-bus';

/** This process's end of the wake channel chat-service and assistant-service share. */
export const {
  listen,
  notify,
  reliable,
  pollDelay,
  start: startWakeBus
} = createWakeBus({ channel: CHAT_WAKE_CHANNEL });
