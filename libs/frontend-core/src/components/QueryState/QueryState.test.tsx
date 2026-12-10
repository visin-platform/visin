import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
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

  it('offers to try again', () => {
    const onRetry = vi.fn();
    render(
      <QueryState query={{ data: undefined, error: new Error('Timed out') }} onRetry={onRetry}>
        {() => null}
      </QueryState>
    );
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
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
