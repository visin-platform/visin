/**
 * Short notices ("Saved", "Message copied") from anywhere on the page.
 *
 * Sent as a window event rather than through React context: each federated
 * remote bundles its own copy of this library, so a context the shell provided
 * would be invisible to them. The window is the one thing they all share.
 */
export type ToastSeverity = 'success' | 'info' | 'warning' | 'error';

export interface ToastDetail {
  message: string;
  severity?: ToastSeverity;
}

export const TOAST_EVENT = 'visin:toast';

export const showToast = (message: string, severity?: ToastSeverity): void => {
  window.dispatchEvent(new CustomEvent<ToastDetail>(TOAST_EVENT, { detail: { message, severity } }));
};

/** The function that shows a notice; a `ToastHost` somewhere on the page draws it. */
export const useToast = (): typeof showToast => showToast;
