/** A failure's own words for a log line or a reply, or `fallback` for one that has none. */
export const errorMessage = (error: unknown, fallback = 'Unknown error'): string =>
  (error instanceof Error && error.message) || fallback;
