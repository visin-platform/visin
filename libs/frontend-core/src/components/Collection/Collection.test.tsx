import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../testing';
import { FilterBar, ResultsPagination, ScrollRegion, SearchField, TableRegion } from '.';

it('names the search landmark, the field and the pagination', async () => {
  const onChange = vi.fn();
  const onSubmit = vi.fn((event) => event.preventDefault());
  const { container } = render(
    <>
      <FilterBar label="Search papers" onSubmit={onSubmit}>
        <SearchField label="Title or author" value="" onChange={onChange} />
      </FilterBar>
      <ResultsPagination label="Papers pages" count={3} page={2} />
    </>
  );
  const search = screen.getByRole('search', { name: 'Search papers' });
  fireEvent.change(within(search).getByRole('searchbox', { name: 'Title or author' }), { target: { value: 'fusion' } });
  expect(onChange).toHaveBeenCalledWith('fusion');
  fireEvent.submit(search);
  expect(onSubmit).toHaveBeenCalledOnce();
  const pages = screen.getByRole('navigation', { name: 'Papers pages' });
  expect(within(pages).getByRole('button', { name: 'page 2' })).toHaveAttribute('aria-current', 'page');
  await expectNoAxeViolations(container);
});

it('draws a filter bar without a form where nothing is submitted', () => {
  render(
    <FilterBar label="Filter people">
      <span>filters</span>
    </FilterBar>
  );
  expect(screen.getByRole('search', { name: 'Filter people' }).tagName).toBe('DIV');
});

it('makes an overflowing region a named tab stop', async () => {
  const { container } = render(
    <>
      <ScrollRegion label="Example request" component="pre">
        curl https://example.test
      </ScrollRegion>
      <TableRegion label="Run list">
        <table aria-label="Runs">
          <thead>
            <tr>
              <th>Name</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Alpha</td>
            </tr>
          </tbody>
        </table>
      </TableRegion>
    </>
  );
  for (const name of ['Example request', 'Run list']) {
    expect(screen.getByRole('region', { name })).toHaveAttribute('tabindex', '0');
  }
  expect(within(screen.getByRole('region', { name: 'Run list' })).getByRole('table', { name: 'Runs' })).toBeVisible();
  await expectNoAxeViolations(container);
});
