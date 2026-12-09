/// <reference types="node" />
/**
 * The vite and vitest config every Visin front shares: the dev server, the
 * production build, how tests run and how coverage is measured. A front's
 * `vite.config.ts` names what is its own — port, federation, coverage floors —
 * and nothing else.
 *
 * Runs in Node only. `@module-federation/vite` is loaded when a front asks for
 * federation, so a front that does not federate need not install it.
 */
import { availableParallelism, freemem } from 'node:os';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { mergeConfig, type PluginOption, type UserConfig } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';
import { VISIN_FEDERATION_SHARED, VISIN_REMOTE_ENTRY } from './federation.js';

export interface CoverageFloors {
  statements: number;
  branches: number;
  functions: number;
  lines: number;
}

export interface FrontConfig {
  /** The front's folder: pass `import.meta.dirname`. */
  root: string;
  /** The dev server's port. */
  port: number;
  /**
   * Module federation. With `exposes` the front is a remote that shell-front
   * loads from its origin; without, it is the host. Remotes are not listed:
   * where they live is deployment config, registered at runtime.
   */
  federation?: { name: string; exposes?: Record<string, string> };
  /** Coverage floors, set just below current coverage; raise them, never lower one to pass. */
  thresholds: CoverageFloors;
  /** Plugins that must run before React's (landing-front's MDX). */
  plugins?: PluginOption[];
  /** Options for React's plugin. */
  react?: Parameters<typeof react>[0];
  /** What this front alone needs, merged over the shared config. */
  overrides?: UserConfig;
}

async function federationPlugin({ name, exposes }: NonNullable<FrontConfig['federation']>): Promise<PluginOption> {
  const { federation } = await import('@module-federation/vite');
  return federation({
    name,
    ...(exposes ? { filename: VISIN_REMOTE_ENTRY, exposes } : { remotes: {} }),
    shared: VISIN_FEDERATION_SHARED,
    dts: false
  });
}

export function defineFrontConfig(front: FrontConfig) {
  return defineConfig(async () => {
    const testing = Boolean(process.env.VITEST);
    // A remote needs absolute asset URLs in dev, so the shell's page fetches them from here.
    const remote = Boolean(front.federation?.exposes);

    const shared: UserConfig = {
      // Unit tests read no .env: a test stubs what it needs from import.meta.env,
      // so a developer's local .env cannot make a suite pass here and fail in CI.
      envDir: testing ? false : undefined,
      // The release, passed by publish-images.yml as a build argument; browser telemetry reports it.
      define: { __APP_VERSION__: JSON.stringify(process.env.APP_VERSION || 'dev') },
      plugins: [
        ...(front.plugins ?? []),
        react(front.react),
        // Vitest has no use for the federation build, so it is left out there.
        ...(front.federation && !testing ? [await federationPlugin(front.federation)] : [])
      ],
      server: {
        port: front.port,
        ...(remote ? { origin: `http://localhost:${front.port}` } : {})
      },
      resolve: {
        alias: { '@': resolve(front.root, './src') }
      },
      build: {
        modulePreload: false,
        // Maps for browser error stacks, read by the collector (Alloy) from the app's container.
        // 'hidden': no sourceMappingURL in the bundle, so browsers never fetch them.
        sourcemap: 'hidden',
        target: 'esnext',
        minify: true,
        cssCodeSplit: false
      },
      test: {
        // Up to 16 workers, fewer when memory is short (about one per free GB), so a busy
        // machine or a second run gets fewer instead of running out, as one did at a worker per core.
        maxWorkers: Math.max(1, Math.min(16, availableParallelism(), Math.floor(freemem() / 2 ** 30))),
        // Bundle these once instead of re-importing thousands of modules in every test file
        // (vision-front: 33s -> 17s). A package a test replaces with vi.mock cannot be listed.
        deps: {
          optimizer: {
            client: {
              enabled: true,
              include: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled']
            }
          }
        },
        globals: true,
        environment: 'jsdom',
        exclude: [...configDefaults.exclude, 'e2e/**'],
        setupFiles: ['./src/test/setup.ts'],
        coverage: {
          provider: 'v8',
          reporter: ['text', 'lcov'],
          include: ['src/**/*.{ts,tsx}'],
          exclude: ['src/test/**', 'src/main.tsx', 'src/**/*.d.ts'],
          thresholds: { ...front.thresholds }
        }
      }
    };

    return mergeConfig(shared, front.overrides ?? {});
  });
}
