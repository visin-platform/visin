/**
 * What each part of Visin is, in one sentence, for the place someone first meets it: an empty tab. One table, so the
 * Epochs tab and the project's evaluations list never describe the same thing two ways.
 */
export const CONCEPTS = {
  epochs: 'An epoch is one pass over the training data; each one reports the losses and metrics the run recorded.',
  evaluations:
    'An evaluation is one checkpoint measured on test data, reported by the run’s test stage. Scored on a suite, it can be ranked on a leaderboard.',
  benchmarks: 'A benchmark is a speed and memory measurement of the model, reported by the run’s benchmark stage.',
  visualizations:
    'Visualizations are images a run renders, such as predictions or ground truth, in its visualize stage.',
  config: 'The config is the settings a run started with: model, data and hyperparameters.',
  systemInfo: 'System info is the memory, GPU and power use a run reported with each epoch.',
  findings: 'A finding is a conclusion about runs, written by a person or an assistant, citing the runs it rests on.',
  comparisons: 'A comparison is a saved set of runs, shown side by side: what differed, and how each one scored.'
} as const;

export type Concept = keyof typeof CONCEPTS;
