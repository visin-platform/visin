/** Text taken literally inside a Mongo `$regex`, so a search for `a.b` does not also find `axb`. */
export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
