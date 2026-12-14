import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { EpochData } from './EpochData';

it('exposes exact values and distinguishes a missing reading from zero', async () => {
  render(<EpochData title="Loss" epochs={[1, 2, 3]} series={[{ label: 'Validation', data: [0.123456, null, 0] }]} />);
  expect(screen.queryByRole('table')).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('View data for Loss'));
  const table = await screen.findByRole('table', { name: 'Loss' });
  expect(within(table).getByRole('columnheader', { name: 'Validation' })).toBeVisible();
  expect(within(table).getByRole('cell', { name: '0.123456' })).toBeVisible();
  expect(within(table).getByRole('cell', { name: 'Not reported' })).toBeVisible();
  expect(within(table).getByRole('cell', { name: '0' })).toBeVisible();
});
