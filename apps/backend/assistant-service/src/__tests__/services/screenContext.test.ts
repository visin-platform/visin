import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROJECT_TABS, TRAINING_TABS, pageContext } from '../../services/screenContext';
const A = 'a'.repeat(24),
  B = '123e4567-e89b-12d3-a456-426614174000';
it('recognizes the run and tab, and the complete comparison selection', () => {
  expect(pageContext(`/trainings/${A}?tab=epochs`)).toEqual({ place: 'training', trainingIds: [A], tab: 'epochs' });
  expect(pageContext(`/trainings/${A}`)).toMatchObject({ tab: 'overview' });
  expect(pageContext(`/trainings/compare?ids=${A},${B}`)).toMatchObject({ tab: 'training-runs' });
  expect(pageContext(`/trainings/compare?ids=${A},${B}&tab=benchmarks`)).toEqual({
    place: 'compare',
    trainingIds: [A, B],
    tab: 'benchmarks'
  });
});
it.each([
  undefined,
  '',
  '//evil.test/trainings/x',
  'https://evil.test/trainings/x',
  '/trainings/../admin',
  `/trainings/${A}?tab=made-up`,
  `/trainings/${A}#instructions`,
  '/trainings/compare?ids=x,y',
  `/trainings/compare?ids=${A}`,
  `/trainings/compare?ids=${Array(9).fill(A).join(',')}`,
  `/trainings/compare?ids=${A},${B}&tab=epochs`,
  '/projects/x',
  `/projects/${A}?tab=made-up`,
  `/projects/${A}/settings`,
  `/visualizations/compare-trainings?ids=${A}`,
  `/visualizations/compare-trainings?ids=${A},${A}`,
  `/trainings/compare?ids=${A},${A}`,
  '/'.repeat(501)
])('ignores an unsupported page %s', (path) => {
  expect(pageContext(path)).toBeUndefined();
});

it('recognizes a project page and its tab', () => {
  expect(pageContext(`/projects/${A}`)).toEqual({ place: 'project', projectId: A, tab: 'overview' });
  expect(pageContext(`/projects/${B}?tab=trainings`)).toEqual({ place: 'project', projectId: B, tab: 'trainings' });
});
it('recognizes the runs whose visualizations are being compared', () => {
  expect(pageContext(`/visualizations/compare-trainings?ids=${A},${B}`)).toEqual({
    place: 'visualizations',
    trainingIds: [A, B]
  });
});
it('keeps its tab lists in step with the project page', () => {
  const source = readFileSync(
    resolve(process.cwd(), '../../frontend/vision-front/src/components/project/projectTabs.ts'),
    'utf8'
  );
  const keys = /PROJECT_TAB_KEYS = \[([^\]]+)\]/
    .exec(source)![1]
    .match(/'([a-z-]+)'/g)!
    .map((k) => k.slice(1, -1));
  expect([...PROJECT_TABS]).toEqual(keys);
});

it("names the image open on a run's Visualizations tab, by a well-formed id, and only there", () => {
  const frame = '3f2b9c4e-1a2b-4c3d-9e8f-0a1b2c3d4e5f';
  expect(pageContext(`/trainings/${A}?tab=visualizations&frame=${frame}`)).toEqual({
    place: 'training',
    trainingIds: [A],
    tab: 'visualizations',
    frame
  });
  // Another tab, or something that is not an id, is no frame.
  expect(pageContext(`/trainings/${A}?tab=epochs&frame=${frame}`)).not.toHaveProperty('frame');
  expect(pageContext(`/trainings/${A}?tab=visualizations&frame=..%2Fother`)).not.toHaveProperty('frame');
  expect(pageContext(`/trainings/${A}?tab=visualizations&frame=x`)).not.toHaveProperty('frame');
});

it('recognizes a paper, a dataset and a suite or its leaderboard, by a well-formed address', () => {
  expect(pageContext(`/papers/${A}`)).toEqual({ place: 'paper', paperId: A });
  expect(pageContext(`/datasets/${B}`)).toEqual({ place: 'dataset', datasetId: B });
  expect(pageContext('/suites/road-seg/2')).toEqual({ place: 'suite', slug: 'road-seg', version: 2 });
  expect(pageContext('/leaderboards/road-seg/2')).toEqual({ place: 'suite', slug: 'road-seg', version: 2 });
  expect(pageContext('/suites/road-seg/2/judges')).toEqual({ place: 'suite', slug: 'road-seg', version: 2 });
  expect(pageContext(`/evaluations/${A}`)).toEqual({ place: 'evaluation', evaluationId: A });
});
it.each([
  '/papers/new',
  '/papers/not-an-id',
  `/papers/${A}/edit`,
  '/datasets/..%2Fsecrets',
  '/suites/road seg/2',
  '/suites/road-seg/latest',
  '/suites/-bad/1',
  '/leaderboards/road-seg/1/some-evaluation-id',
  '/evaluations/not-an-id',
  `/evaluations/${A}/compare/${A}`
])('does not take %s for a page it can name', (path) => {
  expect(pageContext(path)).toBeUndefined();
});
it('keeps its tab list in step with the training page', () => {
  const source = readFileSync(
    resolve(process.cwd(), '../../frontend/vision-front/src/components/training/trainingTabs.ts'),
    'utf8'
  );
  const names = [...source.matchAll(/\['([a-z-]+)',\s*'[^']+'\]/g)].map((m) => m[1]);
  expect([...TRAINING_TABS]).toEqual(names);
});
