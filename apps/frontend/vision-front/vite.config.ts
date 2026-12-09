import { defineFrontConfig } from '@visin/frontend-core/vite';
import { VISIN_REMOTE_MODULE, VISIN_UPLOADS_MODULE } from '@visin/frontend-core/federation';

// A module-federation remote: shell-front loads `./App` from this origin's remoteEntry.js,
// and `./Uploads`, the upload corner, to show on every page of the shell.
export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3012,
  federation: {
    name: 'vision',
    exposes: {
      [VISIN_REMOTE_MODULE]: './src/federation/RemoteApp.tsx',
      [VISIN_UPLOADS_MODULE]: './src/federation/RemoteUploads.tsx'
    }
  },
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 91, branches: 83, functions: 88, lines: 92 },
  overrides: { test: { pool: 'threads' } }
});
