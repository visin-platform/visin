import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { expectFocusReturnsTo, expectNoAxeViolations } from '.';

it('reports an unnamed button with its violated rule', async () => {
  // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- Intentionally unnamed to prove the axe check fails.
  const { container } = render(<button type="button" />);
  await expect(expectNoAxeViolations(container)).rejects.toThrow('button-name');
});

it('accepts a named button and checks that focus returned to it', async () => {
  const { container } = render(<button type="button">Open editor</button>);
  const trigger = screen.getByRole('button', { name: 'Open editor' });
  await expectNoAxeViolations(container);
  expect(() => expectFocusReturnsTo(trigger)).toThrow('Focus did not return');
  trigger.focus();
  expectFocusReturnsTo(trigger);
});
