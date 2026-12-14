import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Loader } from './Loader';
import { expectNoAxeViolations } from '../../testing';

describe('Loader', () => {
  it('renders the default loading message', () => {
    render(<Loader />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('associates the custom message with the progress bar', async () => {
    const { container } = render(<Loader message="Fetching data..." />);
    expect(screen.getByText('Fetching data...')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Fetching data...' })).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('does not show the default message when a custom one is provided', () => {
    render(<Loader message="Please wait" />);
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});
