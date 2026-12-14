import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButton } from './CopyButton';
import { ToastHost } from './Toast';
import { expectNoAxeViolations } from '../testing';

afterEach(() => vi.unstubAllGlobals());

describe('CopyButton', () => {
  it('announces success without reading the copied value and keeps focus', async () => {
    let finish!: () => void;
    const writeText = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    render(
      <>
        <CopyButton text="secret" label="Copy key" />
        <ToastHost />
      </>
    );
    const button = screen.getByRole('button', { name: 'Copy key' });
    button.focus();
    fireEvent.click(button);
    fireEvent.click(button);
    expect(writeText).toHaveBeenCalledExactlyOnceWith('secret');
    await act(async () => finish());
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard');
    expect(screen.getByRole('status')).not.toHaveTextContent('secret');
    expect(button).toHaveFocus();
  });

  it('explains how to copy manually when the clipboard is unavailable', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined });
    render(
      <>
        <CopyButton text="sample" label="Copy sample" />
        <ToastHost />
      </>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Copy sample' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Select and copy the text manually');
  });

  it('does not announce a copy after its control has been removed', async () => {
    let finish!: () => void;
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: {
        writeText: () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          })
      }
    });
    const { rerender } = render(
      <>
        <ToastHost />
        <CopyButton text="sample" label="Copy sample" />
      </>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Copy sample' }));
    rerender(
      <>
        <ToastHost />
      </>
    );
    await act(async () => finish());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

it('has no accessibility violations before and after it has announced', async () => {
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: () => Promise.resolve() } });
  const { container } = render(
    <>
      <CopyButton text="sample" label="Copy sample" />
      <ToastHost />
    </>
  );
  await expectNoAxeViolations(container);
  fireEvent.click(screen.getByRole('button', { name: 'Copy sample' }));
  expect(await screen.findByRole('status')).toBeInTheDocument();
  await expectNoAxeViolations(document.body, { rules: { region: { enabled: false } } });
});
