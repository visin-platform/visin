import { afterEach, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { TAB_ID, screenContext, useCurrentPath } from './screen';

afterEach(() => vi.useRealTimers());

it('names this page load with an id the server accepts', () => {
  expect(TAB_ID).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
});

it('reports the tab and page only from the side panel', () => {
  window.history.replaceState({}, '', '/trainings/abc?tab=epochs');
  expect(screenContext(false)).toBeUndefined();
  expect(screenContext(true)).toEqual({ tabId: TAB_ID, path: '/trainings/abc?tab=epochs' });
  window.history.replaceState({}, '', `/x?${'a'.repeat(600)}`);
  expect(screenContext(true)?.path).toHaveLength(500);
});

it('sends the page asked about from a chat that cannot see it', () => {
  expect(screenContext(false, '/datasets/d1')).toEqual({ tabId: TAB_ID, path: '/datasets/d1' });
  // Beside the page, the page itself is what counts, wherever the question started.
  window.history.replaceState({}, '', '/suites/road/2');
  expect(screenContext(true, '/datasets/d1')).toEqual({ tabId: TAB_ID, path: '/suites/road/2' });
});

it('follows the shell as it moves the page', () => {
  window.history.replaceState({}, '', '/projects/p1');
  const { result } = renderHook(() => useCurrentPath());
  expect(result.current).toBe('/projects/p1');
  act(() => {
    window.__visinLocation = '/papers/x';
    window.dispatchEvent(new CustomEvent('visin:location', { detail: '/papers/x' }));
  });
  expect(result.current).toBe('/papers/x');
  delete window.__visinLocation;
});

it('keeps the same tab identity when the remote module is reloaded', async () => {
  vi.resetModules();
  const reloaded = await import('./screen');
  expect(reloaded.TAB_ID).toBe(TAB_ID);
  expect(reloaded.screenContext(true)?.tabId).toBe(TAB_ID);
});
