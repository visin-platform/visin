import { describe, expect, it } from 'vitest';
import { configDiff, flattenConfig } from './configDiff';

describe('flattenConfig', () => {
  it('names nested settings by their path and keeps lists and empty objects whole', () => {
    expect(
      Object.fromEntries(flattenConfig({ model: { backbone: 'r50', layers: [1, 2] }, lr: 0.01, extra: {} }))
    ).toEqual({ 'model.backbone': 'r50', 'model.layers': [1, 2], lr: 0.01, extra: {} });
  });
});

const run = (id: string, config: Record<string, unknown> | null | undefined) => ({ id, name: `Run ${id}`, config });

describe('configDiff', () => {
  it('splits settings into those that differed and those every run shared', () => {
    const diff = configDiff([
      run('a', { lr: 0.01, model: { backbone: 'r50' }, epochs: 20 }),
      run('b', { lr: 0.001, model: { backbone: 'r50' }, epochs: 20 })
    ]);

    expect(diff.differing).toEqual([{ path: 'lr', values: ['0.01', '0.001'] }]);
    expect(diff.same.map((row) => row.path)).toEqual(['epochs', 'model.backbone']);
  });

  it('counts a setting only one run has as a difference', () => {
    const diff = configDiff([run('a', { lr: 0.01 }), run('b', { lr: 0.01, warmup: 5 })]);

    expect(diff.differing).toEqual([{ path: 'warmup', values: [undefined, '5'] }]);
  });

  it('compares a list as one value', () => {
    const diff = configDiff([run('a', { sizes: [512, 512] }), run('b', { sizes: [512, 1024] })]);

    expect(diff.differing).toEqual([{ path: 'sizes', values: ['[512,512]', '[512,1024]'] }]);
  });

  it('tells a number from the same digits as text', () => {
    expect(configDiff([run('x', { a: 1 }), run('y', { a: '1' })]).differing).toEqual([
      { path: 'a', values: ['1', '1'] }
    ]);
    expect(configDiff([run('x', { a: null }), run('y', {})]).differing).toEqual([
      { path: 'a', values: ['null', undefined] }
    ]);
  });

  it('leaves out runs without a config and names them', () => {
    const diff = configDiff([run('a', { lr: 1 }), run('b', null), run('c', undefined), run('d', { lr: 2 })]);

    expect(diff.runs.map((r) => r.id)).toEqual(['a', 'd']);
    expect(diff.without.map((r) => r.id)).toEqual(['b', 'c']);
    expect(diff.differing).toEqual([{ path: 'lr', values: ['1', '2'] }]);
  });
});
