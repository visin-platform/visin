/** The tabs of a run's page, by the name `?tab=` takes. */
export const TRAINING_TABS = [
  ['overview', 'Overview'],
  // An inference run's recorded decisions; a training run has none and does not show the tab.
  ['samples', 'Samples'],
  // An inference run's decisions against the human audit of them.
  ['audit', 'Audit'],
  ['epochs', 'Epochs'],
  ['evaluations', 'Evaluations'],
  ['visualizations', 'Visualizations'],
  ['models', 'Models'],
  ['system-info', 'System Info'],
  ['config', 'Config'],
  ['benchmarks', 'Benchmarks'],
  ['analysis', 'Analysis']
] as const;

export type TrainingTab = (typeof TRAINING_TABS)[number][0];

/** What a run's page knows about what the run holds; `undefined` where the answer has not come yet. */
export interface RunTabFacts {
  canWrite: boolean;
  hasSystemInfo: boolean;
  hasConfig: boolean;
  benchmarks: number | undefined;
  visualizationTypes: number | undefined;
  evaluations: number | undefined;
}

/**
 * The tabs a run cannot fill, left out rather than shown empty: a run page with eleven tabs, most of them blank,
 * hides the few that matter. Decided by what the run holds, never by its kind.
 *
 * A tab is hidden only on a clear zero, so an unanswered or failed count keeps it, and its empty state explains
 * itself. Evaluations and Visualizations stay for someone who can write to the run, because uploading one by hand
 * happens on that tab.
 */
export function hiddenRunTabs(facts: RunTabFacts): TrainingTab[] {
  const hidden: TrainingTab[] = [];
  if (!facts.hasSystemInfo) hidden.push('system-info');
  if (!facts.hasConfig) hidden.push('config');
  if (facts.benchmarks === 0) hidden.push('benchmarks');
  if (!facts.canWrite && facts.evaluations === 0) hidden.push('evaluations');
  if (!facts.canWrite && facts.visualizationTypes === 0) hidden.push('visualizations');
  return hidden;
}
