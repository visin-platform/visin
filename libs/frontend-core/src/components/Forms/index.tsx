import { useId, type ReactNode, type RefObject } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  type DialogProps
} from '@mui/material';
import { focusDialogControl } from '../Page/dialogFocus';

// MUI Select's native input and TextareaAutosize's shadow copy are aria-hidden and out of the tab order: skip them.
const FIRST_FIELD = [
  'input:not([type=hidden]):not(:disabled):not([aria-hidden=true]):not([tabindex="-1"])',
  'textarea:not(:disabled):not([aria-hidden=true])',
  'select:not(:disabled)'
].join(', ');

export interface FormError {
  message: string;
  fieldId?: string;
}

export interface FormErrorSummaryProps {
  errors: readonly FormError[];
}

export function FormErrorSummary({ errors }: FormErrorSummaryProps) {
  if (errors.length === 0) return null;
  return (
    <Alert severity="error" sx={{ mb: 2 }}>
      {errors.map(({ message, fieldId }, index) => (
        <Box key={index}>
          {fieldId ? (
            <Link
              // The alert's own text colour: the primary blue falls under 4.5:1 on the error tint.
              color="inherit"
              underline="always"
              href={`#${fieldId}`}
              onClick={(event) => {
                const field = event.currentTarget.ownerDocument.getElementById(fieldId);
                if (!field) return;
                event.preventDefault();
                field.focus();
              }}
            >
              {message}
            </Link>
          ) : (
            message
          )}
        </Box>
      ))}
    </Alert>
  );
}

export interface FormSectionProps {
  label: string;
  children: ReactNode;
}

export function FormSection({ label, children }: FormSectionProps) {
  return (
    <Box component="fieldset" sx={{ border: 0, m: 0, p: 0, minWidth: 0, mb: 2 }}>
      <Box component="legend" sx={{ typography: 'subtitle2', p: 0, mb: 1 }}>
        {label}
      </Box>
      {children}
    </Box>
  );
}

export interface FormDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  submitLabel: string;
  submittingLabel?: string;
  busy?: boolean;
  submitDisabled?: boolean;
  maxWidth?: DialogProps['maxWidth'];
  initialFocus?: RefObject<HTMLElement | null>;
  onCancel: () => void;
  onSubmit: () => void;
  errors?: readonly FormError[];
}

export function FormDialog({
  open,
  title,
  children,
  submitLabel,
  submittingLabel,
  busy = false,
  submitDisabled = false,
  maxWidth = 'sm',
  initialFocus,
  onCancel,
  onSubmit,
  errors = []
}: FormDialogProps) {
  const titleId = useId();
  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onCancel}
      aria-labelledby={titleId}
      maxWidth={maxWidth}
      fullWidth
      slotProps={{
        transition: {
          // A field's own `autoFocus` can lose to the modal's focus trap, which then rests on the dialog itself.
          onEntered: (node: HTMLElement) =>
            focusDialogControl(initialFocus ? initialFocus.current : node.querySelector<HTMLElement>(FIRST_FIELD)),
          // MUI returns focus to the trigger. One that has gone (a phone turned, so the header button became a
          // floating one) would leave focus on the page body: the main area is the nearest place to carry on from.
          onExited: (node: HTMLElement) => {
            const active = document.activeElement;
            if (active === document.body || node.contains(active)) document.querySelector<HTMLElement>('main')?.focus();
          }
        }
      }}
    >
      <Box
        component="form"
        // The form passes the dialog's height on, so its body scrolls and its actions stay in sight.
        sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy && !submitDisabled) onSubmit();
        }}
      >
        <DialogTitle id={titleId}>{title}</DialogTitle>
        <DialogContent>
          <FormErrorSummary errors={errors} />
          {children}
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy || submitDisabled}>
            {busy ? (submittingLabel ?? `${submitLabel}…`) : submitLabel}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
