import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LiveUpdatesButton, StatusChip, StatusMessage } from '.';
import { expectNoAxeViolations } from '../../testing';

it('names states with text and uses polite notices for success', async () => {
  const { container } = render(
    <>
      <StatusChip label="Unknown" />
      <StatusMessage severity="success">Saved</StatusMessage>
    </>
  );
  expect(screen.getByText('Unknown')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Saved');
  await expectNoAxeViolations(container);
});

it('says what pressing the live updates button will do', async () => {
  const onToggle = vi.fn();
  const { rerender, container } = render(<LiveUpdatesButton paused={false} onToggle={onToggle} />);
  fireEvent.click(screen.getByRole('button', { name: 'Pause live updates' }));
  expect(onToggle).toHaveBeenCalledOnce();
  rerender(<LiveUpdatesButton paused onToggle={onToggle} />);
  expect(screen.getByRole('button', { name: 'Resume live updates' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
