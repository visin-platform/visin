import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryState } from './QueryState';

const list = (data: string[] | undefined, error: unknown = null) => (
  <QueryState query={{ data, error }} empty={<p>No papers yet</p>}>
    {(papers) => <p>{papers.join(', ')}</p>}
  </QueryState>
);

describe('QueryState', () => {
  it('waits with a spinner until there is data or an error', () => {
    render(list(undefined));
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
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
});
