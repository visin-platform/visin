import { describe, expect, it } from 'vitest';
import { hiddenRunTabs, TRAINING_TABS, type RunTabFacts } from './trainingTabs';

const full: RunTabFacts = {
  canWrite: false,
  hasSystemInfo: true,
  hasConfig: true,
  benchmarks: 3,
  visualizationTypes: 2,
  evaluations: 1
};

describe('hiddenRunTabs', () => {
  it('hides nothing on a run that has everything', () => {
    expect(hiddenRunTabs(full)).toEqual([]);
  });

  it('leaves a reader of a run with only epochs at five tabs or fewer', () => {
    const hidden = hiddenRunTabs({
      canWrite: false,
      hasSystemInfo: false,
      hasConfig: false,
      benchmarks: 0,
      visualizationTypes: 0,
      evaluations: 0
    });
    // Models, Samples and Audit are left out by TrainingDetailTabs itself for a training run with no stored model.
    const shown = TRAINING_TABS.map(([name]) => name).filter(
      (name) => !hidden.includes(name) && !['models', 'samples', 'audit'].includes(name)
    );
    expect(shown).toEqual(['overview', 'epochs', 'analysis']);
    expect(shown.length).toBeLessThanOrEqual(5);
  });

  it('keeps Evaluations and Visualizations for someone who can upload to them', () => {
    const hidden = hiddenRunTabs({ ...full, canWrite: true, visualizationTypes: 0, evaluations: 0 });
    expect(hidden).not.toContain('evaluations');
    expect(hidden).not.toContain('visualizations');
  });

  it('keeps a tab whose count has not come back, so a slow or failed answer never hides data', () => {
    expect(
      hiddenRunTabs({ ...full, benchmarks: undefined, visualizationTypes: undefined, evaluations: undefined })
    ).toEqual([]);
  });

  it('hides Benchmarks on a clear zero even for a writer, since nothing is uploaded there', () => {
    expect(hiddenRunTabs({ ...full, canWrite: true, benchmarks: 0 })).toEqual(['benchmarks']);
  });
});
