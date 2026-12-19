import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
const cli = fileURLToPath(new URL('../node_modules/oxlint/bin/oxlint', import.meta.url));
const configOf = (workspace) => fileURLToPath(new URL(`../${workspace}/.oxlintrc.json`, import.meta.url));
const config = configOf('apps/frontend/account-front');
function lint(source, check, { config: cfg = config, name = 'Example.tsx' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'visin-lint-'));
  try {
    const file = join(dir, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, source);
    const result = spawnSync(process.execPath, [cli, '--config', cfg, file], { encoding: 'utf8' });
    check(result.status, result.stdout + result.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
test('rejects literal colors and template colors', () =>
  lint(
    'export function Example() { return <div style={{ color: "#ff0000", boxShadow: `0 0 rgb(1, 2, 3)` }} />; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /visin\(no-color-literals\)/);
    }
  ));
test('accepts theme palette paths', () =>
  lint('export function Example() { return <div style={{ color: "text.primary" }} />; }', (status, output) =>
    assert.equal(status, 0, output)
  ));
test('preserves React hook ordering checks', () =>
  lint(
    'import { useState } from "react"; export function Example({ flag }: { flag: boolean }) { if (flag) useState(0); return null; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /rules-of-hooks/);
    }
  ));
test('preserves React refresh export boundaries', () =>
  lint('export const value = 42; export function Example() { return null; }', (status, output) => {
    assert.notEqual(status, 0);
    assert.match(output, /only-export-components/);
  }));
test('rejects MUI alpha and theme.palette in fronts', () =>
  lint(
    'import { alpha } from "@mui/material/styles"; export function Example({ theme }: { theme: { palette: { text: string } } }) { return <div title={alpha(theme.palette.text, 0.5)} />; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /visin\(no-mui-alpha\)/);
      assert.match(output, /visin\(no-theme-palette\)/);
    }
  ));
test('rejects literal condition and class names in vision-front, but not in type positions', () => {
  const vision = { config: configOf('apps/frontend/vision-front') };
  lint(
    'export function Example() { return <div title={"day_fair"} data-class="vehicle" />; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.equal(output.match(/visin\(no-taxonomy-literals\)/g)?.length, 2, output);
    },
    vision
  );
  lint(
    'type Kind = "vehicle"; export function Example({ k }: { k: Kind }) { return <div title={k} />; }',
    (status, output) => assert.equal(status, 0, output),
    vision
  );
});
test('rejects bare fetch in backends', () =>
  lint(
    'export async function load() { await fetch("http://peer.example.test"); return globalThis.fetch("http://peer.example.test"); }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.equal(output.match(/visin\(no-bare-fetch\)/g)?.length, 2, output);
    },
    { config: configOf('apps/backend/vision-service'), name: 'example.ts' }
  ));

test('rejects hand-built envelopes in a service', () =>
  lint(
    'export const a = (res: { status: (n: number) => { json: (b: unknown) => void } }) => res.status(201).json({ success: true });',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /visin\(no-hand-envelope\)/);
    },
    { config: configOf('apps/backend/label-service'), name: 'example.ts' }
  ));
test('accepts a reply that is not an envelope', () =>
  lint(
    'export const a = (res: { json: (b: unknown) => void }) => res.json({ issuer: "x" });',
    (status, output) => assert.equal(status, 0, output),
    { config: configOf('apps/backend/label-service'), name: 'example.ts' }
  ));

test('rejects a controller reading an unchecked body', () =>
  lint(
    'export const a = (req: { body: { name?: string } }) => req.body.name;',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /visin\(no-unchecked-body\)/);
    },
    { config: configOf('apps/backend/label-service'), name: 'controllers/example.ts' }
  ));
test('accepts a body handed to a validator', () =>
  lint(
    'declare const parsed: (s: unknown, v: unknown) => unknown; export const a = (req: { body?: unknown }) => parsed(1, req.body ?? {});',
    (status, output) => assert.equal(status, 0, output),
    { config: configOf('apps/backend/label-service'), name: 'controllers/example.ts' }
  ));
test('rejects a query key spelled out where it is used, and accepts one from the key factories', () => {
  lint(
    'export function Example(client: { setQueryData: (k: unknown, v: number) => void }) { client.setQueryData(["papers"], 1); const queryKey = ["x", 1]; return <div data-k={queryKey.length}>{String({ queryKey: ["papers", 2] })}</div>; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.equal(output.match(/visin\(no-inline-query-key\)/g)?.length, 3);
    }
  );
  lint(
    'import { queryKeys } from "./queries/keys"; export function Example({ id }: { id: string }) { return <div title={String({ queryKey: queryKeys.papers(id) })} />; }',
    (status, output) => assert.equal(status, 0, output)
  );
});

test("rejects an error's words read by hand", () =>
  lint(
    'export const a = (err: unknown) => [(err as Error).message, err instanceof Error ? err.message : "failed"];',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.equal(output.match(/visin\(no-hand-error-message\)/g)?.length, 2, output);
    },
    { config: configOf('apps/backend/vision-service'), name: 'example.ts' }
  ));
test('accepts errorMessage and other uses of an error', () =>
  lint(
    'import { errorMessage } from "@visin/backend-core"; export const a = (err: unknown) => [errorMessage(err, "failed"), err instanceof Error ? err.name : "x"];',
    (status, output) => assert.equal(status, 0, output),
    { config: configOf('apps/backend/vision-service'), name: 'example.ts' }
  ));

test("rejects a query's loading and error states written by hand", () =>
  lint(
    'export function A({ q }: { q: { isLoading: boolean; isError: boolean; error: Error | null; data?: string } }) { return <div>{q.isLoading ? <p>…</p> : q.isError ? <p>failed</p> : <p>{q.data}</p>}{q.isPending ? <p>…</p> : q.error ? <p>failed</p> : null}</div>; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.equal(output.match(/visin\(no-hand-query-state\)/g)?.length, 2, output);
    }
  ));
test('accepts a mutation label and states of two different queries', () =>
  lint(
    'export function A({ save, a, b }: { save: { isPending: boolean }; a: { isLoading: boolean }; b: { isError: boolean } }) { return <div>{save.isPending ? "Saving…" : "Save"}{a.isLoading ? <p>…</p> : b.isError ? <p>failed</p> : null}</div>; }',
    (status, output) => assert.equal(status, 0, output)
  ));

test('requires a name for icon-only buttons', () => {
  lint(
    'import { IconButton } from "@mui/material"; export function Example() { return <IconButton />; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /visin\(icon-button-name\)/);
    }
  );
  lint(
    'import { IconButton, Tooltip } from "@mui/material"; export function Example() { return <><IconButton aria-label="Close" /><Tooltip title="Pin"><IconButton /></Tooltip></>; }',
    (status, output) => assert.equal(status, 0, output)
  );
});

test('requires a name for a Select', () => {
  lint(
    'import { Select } from "@mui/material"; export function Example() { return <Select value="" label="Run" />; }',
    (status, output) => {
      assert.notEqual(status, 0);
      assert.match(output, /visin\(select-name\)/);
    }
  );
  lint(
    'import { Select } from "@mui/material"; export function Example() { return <><Select value="" labelId="run" /><Select value="" aria-label="Run" /><Select value="" inputProps={{ "aria-label": "Run" }} /></>; }',
    (status, output) => assert.equal(status, 0, output)
  );
});
test('rejects focus moved on a timer, which races a closing dialog', () => {
  for (const call of [
    'requestAnimationFrame(() => list.current?.focus())',
    'window.requestAnimationFrame(() => { list.current.focus(); })',
    'setTimeout(function () { list.current?.focus(); }, 0)',
    'queueMicrotask(() => list.current?.focus())'
  ]) {
    lint(
      `import { useRef } from "react"; export function Example() { const list = useRef<HTMLDivElement>(null); const close = () => ${call}; return <div ref={list} onClick={close} />; }`,
      (status, output) => {
        assert.notEqual(status, 0, call);
        assert.match(output, /visin\(no-deferred-focus\)/, call);
      }
    );
  }
});
test('accepts a timer that moves no focus, and focus from an effect', () =>
  lint(
    'import { useEffect, useRef } from "react"; export function Example() { const list = useRef<HTMLDivElement>(null); useEffect(() => { list.current?.focus(); const id = requestAnimationFrame(() => list.current?.scrollIntoView()); return () => cancelAnimationFrame(id); }, []); return <div ref={list} />; }',
    (status, output) => assert.equal(status, 0, output)
  ));
