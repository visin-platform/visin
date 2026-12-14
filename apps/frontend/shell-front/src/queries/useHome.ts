import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { homeApi } from '../services/homeApi';
import { queryKeys } from './keys';

/** How often the home page re-reads while a run is training, and how often it looks for one starting. */
const WATCH_MS = 5000;
const IDLE_LOOK_MS = 15000;

/**
 * The home page's runs: how many are training now, the latest ones and the figures over them. A cheap look, now and
 * then, for a run that has started; the list itself is read again quickly only while there is one to watch, so a
 * quiet home page stays quiet.
 */
export function useHomeTrainings(limit: number, enabled: boolean) {
  const [livePaused, setLivePaused] = useState(false);
  const running = useQuery({
    queryKey: queryKeys.home('trainings', 'running'),
    queryFn: () => homeApi.trainings({ limit: 1, status: 'running' }),
    enabled,
    refetchInterval: (query) => (livePaused ? false : (query.state.data?.total ?? 0) > 0 ? WATCH_MS : IDLE_LOOK_MS)
  });
  const recent = useQuery({
    queryKey: queryKeys.home('trainings', 'recent'),
    queryFn: () => homeApi.trainings({ limit }),
    enabled,
    refetchInterval: (query) =>
      !livePaused &&
      (query.state.data?.trainings.some((training) => training.status === 'running') || (running.data?.total ?? 0) > 0)
        ? WATCH_MS
        : false
  });
  const stats = useQuery({
    queryKey: queryKeys.home('training-stats'),
    queryFn: homeApi.trainingStats,
    enabled,
    staleTime: 60_000,
    refetchInterval: !livePaused && (running.data?.total ?? 0) > 0 ? 30_000 : false
  });
  // Offered while there is a run to watch, and for as long as the page is held still.
  const toggleLive =
    (running.data?.total ?? 0) > 0 || livePaused
      ? () => {
          setLivePaused(!livePaused);
          if (livePaused) void Promise.all([running.refetch(), recent.refetch(), stats.refetch()]);
        }
      : undefined;
  return { running, recent, stats, livePaused, toggleLive };
}

export const useHomeProjects = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.home('projects'), queryFn: homeApi.projects, enabled });

export const useMyProjects = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.home('my-projects'), queryFn: homeApi.myProjects, enabled });

export const useMyGroups = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.home('my-groups'), queryFn: homeApi.myGroups, enabled });

export const useInvitations = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.home('invitations'), queryFn: homeApi.invitations, enabled });

export const useLabelingJobs = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.home('jobs'), queryFn: homeApi.jobs, enabled });

export const useHomeFindings = (limit: number, enabled: boolean) =>
  useQuery({ queryKey: queryKeys.home('findings'), queryFn: () => homeApi.findings(limit), enabled });

export function useAnswerInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) => homeApi.answerInvitation(id, accept),
    // Joining changes the viewer's groups and projects as well; the whole page refreshes.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.home() })
  });
}
