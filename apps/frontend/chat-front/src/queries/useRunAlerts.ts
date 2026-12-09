import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getRunAlerts, setRunAlerts } from '../services/runAlerts';
import { queryKeys } from './keys';

/** Whether the person is told when a run of theirs finishes or fails, and how to change it. */
export function useRunAlerts() {
  const queryClient = useQueryClient();
  const key = queryKeys.chat('run-alerts');
  const setting = useQuery({ queryKey: key, queryFn: getRunAlerts, retry: false });
  const change = useMutation({
    mutationFn: (runs: boolean) => setRunAlerts(runs),
    onSuccess: (runs) => queryClient.setQueryData(key, runs)
  });
  return { setting, change };
}
