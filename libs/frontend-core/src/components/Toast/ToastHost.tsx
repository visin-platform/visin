import { useEffect, useState } from 'react';
import { Snackbar } from '@mui/material';
import { StatusMessage } from '../Feedback';
import { TOAST_EVENT, type ToastDetail } from './toast';

/** Keep errors available to dismiss. Short confirmations can go away on their own. */
const CONFIRMATION_MS = 3000;

/**
 * Draws the notices `useToast` sends, the latest replacing the one before. Mount
 * one per page, at its root: in shell-front, or in a front's own `main.tsx`
 * when it runs alone. Never in a `RemoteApp`, which would draw each twice.
 */
export function ToastHost() {
  const [toast, setToast] = useState<(ToastDetail & { id: number }) | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let id = 0;
    const show = (event: Event) => {
      id += 1;
      setToast({ ...(event as CustomEvent<ToastDetail>).detail, id });
      setOpen(true);
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => window.removeEventListener(TOAST_EVENT, show);
  }, []);

  if (!toast) return null;
  const close = (_event: unknown, reason?: string) => {
    if (reason !== 'clickaway') setOpen(false);
  };
  const duration = toast.severity === 'error' ? null : CONFIRMATION_MS;

  return toast.severity ? (
    <Snackbar key={toast.id} open={open} autoHideDuration={duration} onClose={close}>
      <StatusMessage severity={toast.severity} variant="filled" onClose={() => setOpen(false)}>
        {toast.message}
      </StatusMessage>
    </Snackbar>
  ) : (
    <Snackbar
      key={toast.id}
      open={open}
      autoHideDuration={duration}
      onClose={close}
      message={toast.message}
      slotProps={{ content: { role: 'status' } }}
    />
  );
}
