/**
 * What vision-service actually returns, checked at the boundary.
 *
 * Parsing here rather than trusting the shape is the difference between a
 * changed contract surfacing as a message that names the field, on the first
 * call, and surfacing as a plausible-looking answer built from `undefined` —
 * which is by far the worse of the two, because nobody notices. A tool that
 * quietly reports "0 epochs" for a run with three hundred of them is a bug that
 * reaches the user as a fact.
 *
 * Every object is `.loose()`: these endpoints carry far more than the tools
 * read, and rejecting a response for containing an extra field would be a
 * self-inflicted outage on the next unrelated deploy.
 */

export * from './common';
export * from './projects';
export * from './trainings';
export * from './results';
export * from './datasets';
export * from './visualizations';
export * from './findings';
export * from './comparison';
export * from './suites';
export * from './papers';
