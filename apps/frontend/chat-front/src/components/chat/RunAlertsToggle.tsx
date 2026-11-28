import { Science, ScienceOutlined } from '@mui/icons-material';
import { IconButton, Tooltip } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getRunAlerts, setRunAlerts } from '../../services/runAlerts';

const KEY = ['chat', 'run-alerts'] as const;

/**
 * Next to the notification bell once it is on: whether a finished or failed run of yours is announced too. Shown only
 * when the person's setting is known, so a failed read never offers a switch that would act on a guess.
 */
export function RunAlertsToggle() {
  const queryClient = useQueryClient();
  const setting = useQuery({ queryKey: KEY, queryFn: getRunAlerts, retry: false });
  const change = useMutation({
    mutationFn: (runs: boolean) => setRunAlerts(runs),
    onSuccess: (runs) => queryClient.setQueryData(KEY, runs)
  });
  const on = setting.data;
  if (on === undefined) return null;
  const toggle = () => change.mutate(!on);
  return (
    <Tooltip title={on ? 'Run alerts are on: you are told when a run finishes or fails' : 'Get notified when a run finishes or fails'} arrow>
      <span>
        <IconButton
          size="small"
          aria-label={on ? 'Turn off run alerts' : 'Turn on run alerts'}
          aria-pressed={on}
          disabled={change.isPending}
          onClick={toggle}
          color={on ? 'primary' : 'default'}
        >
          {on ? <Science fontSize="small" /> : <ScienceOutlined fontSize="small" />}
        </IconButton>
      </span>
    </Tooltip>
  );
}
