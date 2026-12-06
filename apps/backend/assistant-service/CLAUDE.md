# assistant-service (Vivi) and chat-service

chat-service loads this file too. The repo-wide rules are in [AGENTS.md](../../../AGENTS.md).

- assistant-service (Vivi) is one image with two programs: `index.js` (the API, the internal API chat calls, and
  the guest intake) and `index.worker.js` (the worker), plus `index.all.js` for both in one process (`npm run dev`).
  Which one a process is, is code (`bootstrap.ts`), not an environment setting. Vivi's turns, signed-in and guest,
  run only in the worker, which drains on SIGTERM (`WORKER_DRAIN_MS`) and needs a `stop_grace_period` longer than
  that; compose runs `assistant-service` and `assistant-worker` (`command: node dist/index.worker.js`). A
  deployment needs at least one worker.
- chat-service and assistant-service are separate services that share MongoDB and nothing else (Redis wake
  signals are optional). Each **reads** the other's collections through its own read-only models (typed without write
  methods) and **asks** the other, over its internal API, to change them: chat's
  `/api/chat/internal/assistant/*` (append a message, take a question back, record a finding, set a page selection,
  save shared assistants) and assistant-service's `/api/assistant/internal/*` (prepare a question, resolve an
  assistant, cancel runs, capabilities). One module on each side makes those calls (`chat-service`
  `services/assistantClient.ts`, assistant-service `services/chatClient.ts`). Each service's tests use a fake of the
  other (assistant-service `__tests__/helpers/fakeChat.ts`, chat-service's mocked client); a change to the contract
  changes both. The assistants' public paths are `/api/assistant/*`.
- Chat works without assistant-service: a call to it on a person's path (unsend, edit) is best effort, and what it
  would have done the worker also checks for itself. The worker publishes each answer on its own, so one that chat
  refuses (a 4xx) is let go and chat being away delays answers without stopping visitors' turns.
