import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import ConfigDifferences from './ConfigDifferences';
import type { TrainingComparison } from '@/types';

const item = (id: string, name: string, data?: Record<string, unknown>): TrainingComparison => ({
  training: { _id: id, name, status: 'completed', createdAt: '', updatedAt: '' },
  metrics: {
    totalEpochs: 0,
    totalTime: 0,
    avgEpochTime: 0,
    maxEpochTime: 0,
    cost: { totalHours: 0, cpuCost: 0, gpuCost: 0, totalCost: 0 }
  },
  lastEpoch: null,
  epochs: [],
  aggregatedTestResults: null,
  testResultsCount: 0,
  benchmarks: [],
  config: data ? { name: null, data } : null
});

describe('ConfigDifferences', () => {
  it('lists only the settings that differed, with each run as a column', () => {
    render(
      <ConfigDifferences
        comparisonData={[
          item('a', 'baseline', { lr: 0.01, model: { backbone: 'r50' } }),
          item('b', 'lower lr', { lr: 0.001, model: { backbone: 'r50' } })
        ]}
      />
    );

    expect(screen.getByText('1 setting differed between these runs; 1 were the same.')).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Settings by run' });
    expect(within(table).getByRole('columnheader', { name: 'baseline' })).toBeInTheDocument();
    expect(within(table).getByRole('rowheader', { name: 'lr' })).toBeInTheDocument();
    expect(within(table).getByText('0.001')).toBeInTheDocument();
    expect(within(table).queryByRole('rowheader', { name: 'model.backbone' })).not.toBeInTheDocument();
  });

  it('shows the shared settings on request', () => {
    render(
      <ConfigDifferences
        comparisonData={[item('a', 'one', { lr: 1, seed: 7 }), item('b', 'two', { lr: 2, seed: 7 })]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show 1 shared settings' }));

    expect(screen.getByRole('rowheader', { name: 'seed' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hide shared settings' })).toBeInTheDocument();
  });

  it('marks a setting one run lacks as not set', () => {
    render(
      <ConfigDifferences comparisonData={[item('a', 'one', { lr: 1 }), item('b', 'two', { lr: 1, warmup: 5 })]} />
    );

    expect(screen.getByLabelText('not set')).toBeInTheDocument();
  });

  it('says when every setting was the same', () => {
    render(<ConfigDifferences comparisonData={[item('a', 'one', { lr: 1 }), item('b', 'two', { lr: 1 })]} />);

    expect(screen.getByText('Every setting was the same in these 2 runs.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('needs two runs with a config, and names those without one', () => {
    render(<ConfigDifferences comparisonData={[item('a', 'one', { lr: 1 }), item('b', 'two')]} />);

    expect(
      screen.getByText('Settings can be compared once at least two of these runs report a config.')
    ).toBeInTheDocument();
    expect(screen.getByText('No config: two')).toBeInTheDocument();
  });
});
