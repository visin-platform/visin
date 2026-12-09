/**
 * Every React Query key of this app, so that a query and its invalidation cannot spell it differently. A call with no
 * arguments is the prefix of all of that name's keys: `queryClient.invalidateQueries({ queryKey: queryKeys.x() })`.
 */
const key =
  <const Name extends string>(name: Name) =>
  <const Parts extends readonly unknown[]>(...parts: Parts) =>
    [name, ...parts] as const;

export const queryKeys = {
  adminAudit: key('admin-audit'),
  adminGroup: key('admin-group'),
  adminKeys: key('admin-keys'),
  adminMe: key('admin-me'),
  adminMemberships: key('admin-memberships'),
  adminPolicy: key('admin-policy'),
  adminRuns: key('admin-runs'),
  adminSessions: key('admin-sessions'),
  adminUser: key('admin-user'),
  adminUserNames: key('admin-user-names'),
  adminUsers: key('admin-users'),
  viviPublicProfile: key('vivi-public-profile')
};
