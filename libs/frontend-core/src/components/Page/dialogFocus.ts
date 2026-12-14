/** Restore the initial choice if a closing overlay interrupted focus during dialog entry. */
export function focusDialogControl(control: HTMLElement | null | undefined) {
  const dialog = control?.closest('[role="dialog"]');
  const focused = control?.ownerDocument.activeElement;
  if (dialog && (dialog === focused || !dialog.contains(focused ?? null))) control?.focus();
}
