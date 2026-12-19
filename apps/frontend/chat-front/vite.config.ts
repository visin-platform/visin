import { defineFrontConfig } from '@visin/frontend-core/vite';

// A module-federation remote: shell-front loads these from this origin's remoteEntry.js.
export default defineFrontConfig({
  root: import.meta.dirname,
  port: 3014,
  federation: {
    name: 'chat',
    exposes: {
      './App': './src/federation/RemoteApp.tsx',
      './Panel': './src/federation/RemotePanel.tsx',
      // Mounted once by the shell above every page: notifications now, calls ringing anywhere next.
      './Calls': './src/federation/CallHost.tsx'
    }
  },
  // Baseline for the first chat release; raise as UI coverage grows.
  thresholds: { statements: 90, branches: 84, functions: 85, lines: 92.8 }
});
