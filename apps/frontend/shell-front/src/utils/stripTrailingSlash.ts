/** A configured service address without its closing slash, so a path can be appended with one of its own. */
export const stripTrailingSlash = (url: string): string => url.replace(/\/$/, '');
