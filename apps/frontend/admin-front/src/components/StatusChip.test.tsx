import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusChip from './StatusChip';

it('always names the state in words, including one it has no colour for', () => {
  render(
    <>
      <StatusChip state="failed" />
      <StatusChip state="screen_queued" />
      <StatusChip state="brand_new" detail={2} />
    </>
  );
  expect(screen.getByText('failed')).toBeInTheDocument();
  expect(screen.getByText('queued for page')).toBeInTheDocument();
  expect(screen.getByText('brand_new (2)')).toBeInTheDocument();
});
