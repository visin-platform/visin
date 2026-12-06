import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ObservabilityGate, ObservabilityPageViews } from './Observability';

afterEach(() => vi.useRealTimers());

describe('ObservabilityGate', () => {
  it('shows the app at once with nothing to start', () => {
    render(<ObservabilityGate>app</ObservabilityGate>);
    expect(screen.getByText('app')).toBeInTheDocument();
  });

  it('waits for the start, and goes on when it fails', async () => {
    const start = vi.fn().mockRejectedValue(new Error('blocked'));
    render(<ObservabilityGate start={start}>app</ObservabilityGate>);
    expect(screen.queryByText('app')).not.toBeInTheDocument();
    expect(await screen.findByText('app')).toBeInTheDocument();
  });

  it('does not wait longer than its limit', async () => {
    vi.useFakeTimers();
    const start = () => new Promise<void>(() => undefined);
    render(<ObservabilityGate start={start}>app</ObservabilityGate>);
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(screen.getByText('app')).toBeInTheDocument();
  });
});

describe('ObservabilityPageViews', () => {
  const at = (load?: Parameters<typeof ObservabilityPageViews>[0]['load']) =>
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <ObservabilityPageViews load={load} />
      </MemoryRouter>
    );

  it('reports the page, and nothing without a loader', async () => {
    const trackFrontendPageView = vi.fn();
    at();
    at(async () => ({ trackFrontendPageView }));
    await vi.waitFor(() => expect(trackFrontendPageView).toHaveBeenCalledWith('/projects', expect.any(String)));
    expect(trackFrontendPageView).toHaveBeenCalledTimes(1);
  });

  it('ignores a loader that fails', async () => {
    const load = vi.fn().mockRejectedValue(new Error('blocked'));
    at(load);
    await vi.waitFor(() => expect(load).toHaveBeenCalled());
  });
});
