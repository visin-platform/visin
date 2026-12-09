import { defineFrontConfig } from '@visin/frontend-core/vite';

// A module-federation remote: shell-front loads `./App` from this origin's remoteEntry.js.
export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3007,
  federation: { name: 'account', exposes: { './App': './src/federation/RemoteApp.tsx' } },
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 98.5, branches: 94.5, functions: 99, lines: 99.5 }
});
