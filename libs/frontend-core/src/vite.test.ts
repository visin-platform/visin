// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest';
import type { UserConfig } from 'vite';
import { defineFrontConfig, type FrontConfig } from './vite';

const federation = vi.hoisted(() => vi.fn((options: object) => ({ name: 'federation', options })));
vi.mock('@module-federation/vite', () => ({ federation }));

const floors = { statements: 1, branches: 2, functions: 3, lines: 4 };

async function build(front: Partial<FrontConfig> = {}): Promise<UserConfig> {
  const config = defineFrontConfig({ root: '/app', port: 3000, thresholds: floors, ...front });
  return (config as unknown as () => Promise<UserConfig>)();
}

afterEach(() => {
  vi.unstubAllEnvs();
  federation.mockClear();
});

describe('defineFrontConfig', () => {
  it('sets the port, the @ alias, the floors and hidden source maps', async () => {
    const config = await build();

    expect(config.server).toEqual({ port: 3000 });
    expect(config.resolve?.alias).toEqual({ '@': '/app/src' });
    expect(config.test?.coverage).toMatchObject({ thresholds: floors });
    expect(config.build?.sourcemap).toBe('hidden');
  });

  it('reads no .env and builds no federation under vitest', async () => {
    const config = await build({ federation: { name: 'vision', exposes: { './App': './src/App.tsx' } } });

    expect(config.envDir).toBe(false);
    expect(federation).not.toHaveBeenCalled();
  });

  it('serves a remote from its own origin', async () => {
    vi.stubEnv('VITEST', '');

    const config = await build({ federation: { name: 'vision', exposes: { './App': './src/App.tsx' } } });

    expect(config.envDir).toBeUndefined();
    expect(config.server?.origin).toBe('http://localhost:3000');
    expect(federation).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'vision', filename: 'remoteEntry.js', exposes: { './App': './src/App.tsx' } })
    );
  });

  it('makes a front with nothing to expose the host', async () => {
    vi.stubEnv('VITEST', '');

    const config = await build({ federation: { name: 'shell' } });

    expect(config.server?.origin).toBeUndefined();
    expect(federation).toHaveBeenCalledWith(expect.objectContaining({ name: 'shell', remotes: {} }));
  });

  it('records the release the image was built as', async () => {
    vi.stubEnv('APP_VERSION', '1.2.3');

    expect((await build()).define).toEqual({ __APP_VERSION__: '"1.2.3"' });
  });

  it('merges what one front alone needs over the shared config', async () => {
    const config = await build({
      plugins: [{ name: 'first' }],
      overrides: { build: { cssCodeSplit: true }, test: { pool: 'threads' } }
    });

    expect(config.plugins?.[0]).toMatchObject({ name: 'first' });
    expect(config.build).toMatchObject({ cssCodeSplit: true, target: 'esnext' });
    expect(config.test).toMatchObject({ pool: 'threads', environment: 'jsdom' });
  });
});
