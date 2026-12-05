/** Text as a pattern that matches only itself, so a search for `a.b` does not also find `axb`. */
export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
