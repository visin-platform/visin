import { useCallback, useEffect, useRef } from 'react';

type Target = () => HTMLElement | null | undefined;

/**
 * Moves focus once a dialog has closed. Call the returned function with where focus should go, then close it.
 *
 * MUI's dialog puts focus back on its trigger as it unmounts. When the trigger is gone (the row was removed), that
 * drops focus to the page, so focus has to be placed after the unmount: this effect runs in the same commit, after
 * every unmount cleanup. A `requestAnimationFrame` asked for before closing can fire before that commit and lose.
 */
export function useFocusAfterClose(open: boolean): (target: Target) => void {
  const pending = useRef<Target | null>(null);
  useEffect(() => {
    if (open || !pending.current) return;
    const target = pending.current;
    pending.current = null;
    target()?.focus();
  }, [open]);
  return useCallback((target: Target) => {
    pending.current = target;
  }, []);
}
