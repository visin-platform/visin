/** What to tell the person about a failure: the error's own words, or `fallback` for one that has none. */
export const errorMessage = (error: unknown, fallback = 'Something went wrong'): string =>
  (error instanceof Error && error.message) || fallback;
