import { defineFrontConfig } from '@visin/frontend-core/vite';

// The module-federation host. Where vision, label and account live is deployment
// config, so their URLs come from config.json at runtime and are registered in
// `src/federation/remotes.ts`.
export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3010,
  federation: { name: 'shell' },
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 98, branches: 93.5, functions: 98, lines: 98 }
});
