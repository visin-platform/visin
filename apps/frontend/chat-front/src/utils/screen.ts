import { useSyncExternalStore } from 'react';

/**
 * The page beside the chat. Chat runs in the shell's side panel with no router of its own, so it learns where the page
 * is from the shell's window events, and asks the shell to move it (a link clicked in an answer) with another. The
 * analyst reads the page and never moves it.
 */
declare global {
  interface Window {
    __visinChatTabId?: string;
    /** Where the shell's page is, kept by the shell. */
    __visinLocation?: string;
  }
}

/** Sent by the shell with the page's path whenever its page changes. */
export const LOCATION_EVENT = 'visin:location';
/** Sent to the shell to move the page beside the chat. */
export const NAVIGATE_EVENT = 'visin:navigate';

/** One per page load, including hot reloads and duplicated remote modules. Never shared across browser tabs. */
export const TAB_ID = (window.__visinChatTabId ??= (
  crypto.randomUUID?.() ?? `${Date.now()}${Math.random().toString(36).slice(2)}`
).replaceAll('-', ''));

/**
 * What a message says about the page it was asked on, for the analyst to read. The side panel sends the page beside it.
 * A chat that cannot see the page (on a phone, or the chat page) sends the page it was asked about, if any, which the
 * server reads in the same way.
 */
export function screenContext(panel: boolean, askedOn?: string, hidePage = false) {
  if (!panel) return askedOn ? { tabId: TAB_ID, path: askedOn.slice(0, 500) } : undefined;
  // A page the person cleared is not sent to be read: "/" names no page.
  return { tabId: TAB_ID, path: hidePage ? '/' : currentPath().slice(0, 500) };
}

/** Where the shell's page is: the shell says so as it moves, and a standalone chat is its own page. */
export const currentPath = (): string =>
  window.__visinLocation ?? `${window.location.pathname}${window.location.search}`;

const subscribeToPath = (changed: () => void) => {
  window.addEventListener(LOCATION_EVENT, changed);
  window.addEventListener('popstate', changed);
  return () => {
    window.removeEventListener(LOCATION_EVENT, changed);
    window.removeEventListener('popstate', changed);
  };
};

/** The page beside the chat, kept current as the shell moves it: the chat has no router of its own to say so. */
export const useCurrentPath = (): string => useSyncExternalStore(subscribeToPath, currentPath);
