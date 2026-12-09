import { defineFrontConfig } from '@visin/frontend-core/vite';

// A module-federation remote: shell-front loads `./App` from this origin's remoteEntry.js.
export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3008,
  federation: { name: 'label', exposes: { './App': './src/federation/RemoteApp.tsx' } },
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 97, branches: 92, functions: 95, lines: 98 }
});
