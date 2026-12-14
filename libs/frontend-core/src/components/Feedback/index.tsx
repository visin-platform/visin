import { Alert, Button, Chip, type AlertProps, type ChipProps } from '@mui/material';

export interface StatusChipProps {
  label: string;
  tone?: ChipProps['color'];
  variant?: ChipProps['variant'];
}

export function StatusChip({ label, tone = 'default', variant = 'outlined' }: StatusChipProps) {
  return <Chip size="small" variant={variant} color={tone} label={label} sx={{ textTransform: 'capitalize' }} />;
}

export type StatusMessageProps = Omit<AlertProps, 'role'>;

export function StatusMessage({ severity = 'info', ...props }: StatusMessageProps) {
  return <Alert {...props} severity={severity} role={severity === 'error' ? 'alert' : 'status'} />;
}

export interface LiveUpdatesButtonProps {
  paused: boolean;
  onToggle: () => void;
}

/** Stops and restarts a page that refreshes itself (WCAG 2.2.2). Show it while there is something to pause. */
export function LiveUpdatesButton({ paused, onToggle }: LiveUpdatesButtonProps) {
  return (
    <Button size="small" variant="text" onClick={onToggle}>
      {paused ? 'Resume live updates' : 'Pause live updates'}
    </Button>
  );
}
