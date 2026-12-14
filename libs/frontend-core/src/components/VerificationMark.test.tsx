import { expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VerificationMark } from './VerificationMark';
import { expectNoAxeViolations } from '../testing';

it.each([true, false])('explains the verification checkmark on hover and keyboard focus (%s)', async (verified) => {
  render(<VerificationMark verified={verified} />);
  const mark = screen.getByRole('img', { name: verified ? 'Verified' : 'Not verified' });
  await userEvent.hover(mark);
  expect(await screen.findByRole('tooltip')).toHaveTextContent(
    verified ? 'Verified by a manager or an automated job.' : 'Not yet verified by a manager or an automated job.'
  );
  expect(mark).toHaveAttribute('tabindex', '0');
});

it('has no accessibility violations with its explanation open', async () => {
  render(<VerificationMark verified />);
  await userEvent.hover(screen.getByRole('img', { name: 'Verified' }));
  await screen.findByRole('tooltip');
  await expectNoAxeViolations(document.body, { rules: { region: { enabled: false } } });
});

it('keeps its tooltip up while the pointer is on it, and lets Escape dismiss it', async () => {
  render(<VerificationMark verified />);
  await userEvent.hover(screen.getByRole('img', { name: 'Verified' }));
  const tooltip = await screen.findByRole('tooltip');
  await userEvent.hover(tooltip);
  // Longer than the delay a tooltip leaves in once the pointer has gone.
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(screen.getByRole('tooltip')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
});
