import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { QueryState } from './QueryState';
import { expectNoAxeViolations } from '../../testing';

const list = (data: string[] | undefined, error: unknown = null) => (
  <QueryState query={{ data, error }} empty={<p>No papers yet</p>}>
    {(papers) => <p>{papers.join(', ')}</p>}
  </QueryState>
);

describe('QueryState', () => {
  it('waits with a named spinner until there is data or an error', async () => {
    const { container } = render(list(undefined));
    expect(screen.getByRole('progressbar', { name: 'Loading...' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says what failed', () => {
    render(list(undefined, new Error('No access')));
    expect(screen.getByRole('alert')).toHaveTextContent('No access');
  });

  it('says it could not load when the failure has no words', () => {
    render(list(undefined, 'boom'));
    expect(screen.getByRole('alert')).toHaveTextContent('This could not be loaded.');
  });

  it('shows the empty state for an empty list, and the data otherwise', () => {
    const { rerender } = render(list([]));
    expect(screen.getByText('No papers yet')).toBeInTheDocument();

    rerender(list(['a', 'b']));
    expect(screen.getByText('a, b')).toBeInTheDocument();
  });

  it('keeps showing data when a refetch fails', () => {
    render(list(['a'], new Error('offline')));
    expect(screen.getByText('a')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('takes its own loading and emptiness', () => {
    const { rerender } = render(
      <QueryState query={{ data: undefined, error: null }} loading={<p>Hold on</p>}>
        {() => null}
      </QueryState>
    );
    expect(screen.getByText('Hold on')).toBeInTheDocument();

    rerender(
      <QueryState
        query={{ data: { total: 0 }, error: null }}
        empty={<p>Nothing</p>}
        isEmpty={(page) => page.total === 0}
      >
        {() => null}
      </QueryState>
    );
    expect(screen.getByText('Nothing')).toBeInTheDocument();
  });

  it('offers to try again', async () => {
    const onRetry = vi.fn();
    const { container, rerender } = render(
      <QueryState query={{ data: undefined, error: new Error('Timed out') }} onRetry={onRetry}>
        {() => null}
      </QueryState>
    );
    const retry = screen.getByRole('button', { name: 'Retry' });
    await expectNoAxeViolations(container);
    fireEvent.click(retry);
    expect(onRetry).toHaveBeenCalledOnce();
    rerender(list(['Papers']));
    expect(screen.getByText('Papers')).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('lets a quiet place draw the failure itself', () => {
    render(
      <QueryState
        query={{ data: undefined, error: 'boom' }}
        errorText="Could not load runs."
        renderError={(message) => <p>{message}</p>}
      >
        {() => null}
      </QueryState>
    );
    expect(screen.getByText('Could not load runs.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

it('goes from loading to a retry to the data, and stays silent while that data refreshes', async () => {
  const onRetry = vi.fn();
  const view = (query: { data: string[] | undefined; error: unknown }) => (
    <QueryState query={query} onRetry={onRetry}>
      {(rows) => <p>{rows.join(', ')}</p>}
    </QueryState>
  );
  const { rerender, container } = render(view({ data: undefined, error: null }));
  expect(screen.getByRole('progressbar', { name: 'Loading...' })).toBeInTheDocument();
  rerender(view({ data: undefined, error: new Error('The list is unavailable') }));
  expect(screen.getAllByRole('alert')).toHaveLength(1);
  await expectNoAxeViolations(container);
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(onRetry).toHaveBeenCalledOnce();
  rerender(view({ data: ['Alpha'], error: null }));
  expect(screen.getByText('Alpha')).toBeVisible();
  rerender(view({ data: ['Alpha'], error: new Error('refresh failed') }));
  for (const role of ['alert', 'status', 'progressbar']) expect(screen.queryByRole(role)).not.toBeInTheDocument();
});
