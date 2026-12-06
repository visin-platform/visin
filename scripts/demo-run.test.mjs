import assert from 'node:assert/strict';
import { test } from 'node:test';
import { epochResults } from './demo-run.mjs';

const seeded = (seed) => {
  let state = seed;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
};

test('sends the shape the quickstart documents: train and val, losses, mean IoU and per-class IoU', () => {
  const results = epochResults(1, 20, { rand: seeded(1) });
  assert.equal(typeof results.train.loss, 'number');
  assert.equal(typeof results.val.loss, 'number');
  assert.equal(typeof results.val.mean_iou, 'number');
  for (const value of Object.values(results.val).filter((v) => typeof v === 'object')) {
    assert.ok(value.iou >= 0 && value.iou <= 1);
  }
});

test('a normal run improves; an overfitting one gets worse on validation after halfway', () => {
  const normal = (epoch) => epochResults(epoch, 40, { rand: () => 0.5 });
  const overfit = (epoch) => epochResults(epoch, 40, { overfit: true, rand: () => 0.5 });
  assert.ok(normal(40).val.loss < normal(1).val.loss);
  assert.ok(overfit(40).val.loss > overfit(20).val.loss);
  assert.ok(overfit(40).train.loss < overfit(20).train.loss);
});
