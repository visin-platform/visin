import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ToastHost } from './ToastHost';
import { showToast, useToast } from './toast';
import { expectNoAxeViolations } from '../../testing';

afterEach(() => vi.useRealTimers());

describe('toasts', () => {
  it('shows nothing until one is sent', () => {
    const { container } = render(<ToastHost />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the latest notice and lets it go after a while', async () => {
    vi.useFakeTimers();
    render(<ToastHost />);

    act(() => showToast('Saved'));
    act(() => useToast()('Message copied'));
    expect(screen.getByText('Message copied')).toBeInTheDocument();
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();

    // Its time on screen, then the time it takes to leave.
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(screen.queryByText('Message copied')).not.toBeInTheDocument();
  });

  it('ignores a click elsewhere, and closes an error on its button', async () => {
    vi.useFakeTimers();
    render(<ToastHost />);

    act(() => showToast('Could not save', 'error'));
    fireEvent.click(document.body);
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save');

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('stops listening once removed', () => {
    const removed = vi.spyOn(window, 'removeEventListener');
    render(<ToastHost />).unmount();
    expect(removed).toHaveBeenCalledWith('visin:toast', expect.any(Function));
    removed.mockRestore();
  });
});

it.each(['success', 'error'] as const)('has no accessibility violations while a %s notice is up', async (severity) => {
  const { baseElement } = render(<ToastHost />);
  act(() => showToast('Saved', severity));
  await expectNoAxeViolations(baseElement, { rules: { region: { enabled: false } } });
});
