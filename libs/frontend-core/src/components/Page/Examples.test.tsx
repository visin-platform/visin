import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { Table, TableBody, TableCell, TableRow } from '@mui/material';
import { FilterBar, ResultsPagination, SearchField, TableRegion } from '../Collection';
import { expectNoAxeViolations } from '../../testing';
import { QueryState } from '../QueryState';
import { Disclosure, ListRow, Page, PageSection } from '.';

it('composes a searchable collection and links to a detail screen', async () => {
  const change = vi.fn();
  const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const paginate = vi.fn();
  const { container } = render(
    <MemoryRouter>
      <Page
        title="Datasets"
        primaryAction={{ label: 'New dataset', to: '/datasets/new' }}
        secondaryActions={[{ label: 'View trash', to: '/datasets?view=trash' }]}
      >
        <FilterBar label="Filter datasets" onSubmit={submit}>
          <SearchField label="Search datasets" value="" onChange={change} />
          <button type="submit">Search</button>
        </FilterBar>
        <PageSection title="Active datasets">
          <QueryState query={{ data: [{ id: 'public', name: 'Public dataset' }], error: null }}>
            {(items) => items.map((item) => <ListRow key={item.id} title={item.name} to={`/datasets/${item.id}`} />)}
          </QueryState>
        </PageSection>
        <ResultsPagination label="Dataset pages" page={1} count={3} onChange={paginate} />
      </Page>
    </MemoryRouter>
  );
  expect(screen.getByRole('heading', { name: 'Datasets' })).toBeVisible();
  expect(screen.getAllByRole('link', { name: 'New dataset' })).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'Public dataset' })).toHaveAttribute('href', '/datasets/public');
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'public' } });
  expect(change).toHaveBeenCalledWith('public');
  fireEvent.submit(screen.getByRole('search'));
  expect(submit).toHaveBeenCalled();
  fireEvent.click(
    within(screen.getByRole('navigation', { name: 'Dataset pages' })).getByRole('button', { name: /page 2/i })
  );
  expect(paginate).toHaveBeenCalledWith(expect.anything(), 2);
  await expectNoAxeViolations(container);
});

it('gives a wide table a named focus target', async () => {
  const { container } = render(
    <TableRegion label="Epoch results" maxHeight="20rem">
      <Table aria-label="Epoch metrics">
        <TableBody>
          <TableRow>
            <TableCell>1</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableRegion>
  );
  const region = screen.getByRole('region', { name: 'Epoch results' });
  expect(region).toHaveAttribute('tabindex', '0');
  expect(within(region).getByRole('table', { name: 'Epoch metrics' })).toBeVisible();
  await expectNoAxeViolations(container);
});

it('opens and closes the data disclosure through its summary', async () => {
  const { container } = render(
    <Disclosure label="View data">
      <button type="button">Export</button>
    </Disclosure>
  );
  const summary = screen.getByText('View data');
  expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
  fireEvent.click(summary);
  expect(await screen.findByRole('button', { name: 'Export' })).toBeVisible();
  await expectNoAxeViolations(container);
  fireEvent.click(summary);
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument());
});
