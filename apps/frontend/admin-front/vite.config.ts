import { defineFrontConfig } from '@visin/frontend-core/vite';

export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3016,
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 77.5, branches: 75.5, functions: 66, lines: 78 }
});
