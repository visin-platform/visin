/**
 * Every React Query key of this app, so that a query and its invalidation cannot spell it differently. A call with no
 * arguments is the prefix of all of that name's keys: `queryClient.invalidateQueries({ queryKey: queryKeys.x() })`.
 */
const key =
  <const Name extends string>(name: Name) =>
  <const Parts extends readonly unknown[]>(...parts: Parts) =>
    [name, ...parts] as const;

export const queryKeys = {
  admin: key('admin'),
  analyst: key('analyst'),
  directory: key('directory'),
  explore: key('explore'),
  groupProfile: key('group-profile'),
  guestVivi: key('guest-vivi'),
  home: key('home'),
  managedAssistants: key('managed-assistants'),
  profile: key('profile'),
  search: key('search')
};
