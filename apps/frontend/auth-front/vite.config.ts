import { defineFrontConfig } from '@visin/frontend-core/vite';

export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3004,
  // Floor set just below current coverage so CI catches regressions;
  // ratchet these up as more tests are added.
  thresholds: { statements: 98, branches: 95, functions: 95, lines: 99 }
});
