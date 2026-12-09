/**
 * Every React Query key of this app, so that a query and its invalidation cannot spell it differently. A call with no
 * arguments is the prefix of all of that name's keys: `queryClient.invalidateQueries({ queryKey: queryKeys.x() })`.
 */
const key =
  <const Name extends string>(name: Name) =>
  <const Parts extends readonly unknown[]>(...parts: Parts) =>
    [name, ...parts] as const;

export const queryKeys = {
  datasets: key('datasets'),
  job: key('job'),
  jobStats: key('job-stats'),
  jobs: key('jobs'),
  labelFormats: key('label-formats'),
  myGroups: key('my-groups')
};
