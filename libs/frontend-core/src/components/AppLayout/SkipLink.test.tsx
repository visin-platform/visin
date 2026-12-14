import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { SkipLink } from './SkipLink';
import { expectNoAxeViolations } from '../../testing';

it('lets the browser handle modifier clicks and a missing target', () => {
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  try {
    render(
      <>
        <SkipLink targetId="content" />
        <main id="content" tabIndex={-1} />
        <SkipLink targetId="missing" />
      </>
    );
    const [existing, missing] = screen.getAllByRole('link', { name: 'Skip to content' });
    expect(fireEvent.click(existing, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(missing)).toBe(true);
    expect(screen.getByRole('main')).not.toHaveFocus();
    expect(scroll).not.toHaveBeenCalled();
  } finally {
    scroll.mockRestore();
  }
});

it('has no accessibility violations', async () => {
  const { container } = render(
    <>
      <SkipLink targetId="content" />
      <main id="content" tabIndex={-1} />
    </>
  );
  await expectNoAxeViolations(container);
});
