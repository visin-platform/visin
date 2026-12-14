import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ShareButton } from './ShareButton';
import { expectNoAxeViolations, expectFocusReturnsTo } from '../testing';

describe('ShareButton', () => {
  it('offers nothing when this deployment has no service URL', () => {
    render(<ShareButton />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('copies the preview link and confirms success until focus leaves', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<ShareButton url="https://api.example.test/share/project" />);
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Link copied');
    expect(writeText).toHaveBeenCalledWith('https://api.example.test/share/project');
    fireEvent.blur(screen.getByRole('button', { name: 'Share' }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('drops the tag by itself after a moment', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn().mockResolvedValue(undefined) }
      });
      render(<ShareButton url="https://api.example.test/share/project" />);
      fireEvent.click(screen.getByRole('button', { name: 'Share' }));
      await screen.findByRole('status');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(3000);
      });
      expect(screen.queryByRole('status')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('offers a selectable link if clipboard access fails, and lets the reader close it', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
    });
    render(<ShareButton url="https://api.example.test/share/project" />);
    const trigger = screen.getByRole('button', { name: 'Share' });
    trigger.focus();
    fireEvent.click(trigger);
    const input = await screen.findByRole('textbox', { name: 'Share link' });
    expect(input).toHaveValue('https://api.example.test/share/project');
    const select = vi.spyOn(input as HTMLInputElement, 'select');
    fireEvent.focus(input);
    expect(select).toHaveBeenCalled();
    await expectNoAxeViolations(screen.getByRole('dialog'));
    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expectFocusReturnsTo(trigger);
  });
  it('does not report a new page as copied after the URL changes', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const view = render(<ShareButton url="https://api.example.test/share/first" />);
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('status');
    view.rerender(<ShareButton url="https://api.example.test/share/second" />);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('closes a manual-copy dialog belonging to the previous page', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
    });
    const view = render(<ShareButton url="https://api.example.test/share/first" />);
    fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    await screen.findByRole('dialog');
    view.rerender(<ShareButton url="https://api.example.test/share/second" />);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
