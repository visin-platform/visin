import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteJob,
  getFormats,
  getJob,
  getJobStats,
  getMyGroups,
  listJobs,
  setJobVisibility,
  setModelClassMapping,
  transitionJob
} from '../services/jobService';
import { listDatasets } from '../services/datasetService';
import { queryKeys } from './keys';

export const useJob = (jobId: string) => useQuery({ queryKey: queryKeys.job(jobId), queryFn: () => getJob(jobId) });

export const useJobStats = (jobId: string) =>
  useQuery({ queryKey: queryKeys.jobStats(jobId), queryFn: () => getJobStats(jobId) });

/** The jobs a person labels (`worker`) or runs (`admin`). */
export const useJobList = (role: Parameters<typeof listJobs>[0]) =>
  useQuery({ queryKey: queryKeys.jobs(role), queryFn: () => listJobs(role) });

export const useMyGroups = (enabled = true) =>
  useQuery({ queryKey: queryKeys.myGroups(), queryFn: getMyGroups, enabled });

export const useDatasets = (enabled = true) =>
  useQuery({ queryKey: queryKeys.datasets(), queryFn: listDatasets, enabled });

/** The export formats, asked for once the dialog that offers them is open. */
export const useLabelFormats = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.labelFormats(), queryFn: getFormats, enabled });

export function useJobTransition(jobId: string, onError: (error: Error) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: Parameters<typeof transitionJob>[1]) => transitionJob(jobId, action),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.job(jobId) }),
    onError
  });
}

/** A refusal is left on the mutation, to be shown in the dialog that asked, where the person is looking. */
export function useDeleteJob(jobId: string, onDeleted: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs() });
      onDeleted();
    }
  });
}

export function useJobVisibility(jobId: string, onError: (error: Error) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (isPublic: boolean) => setJobVisibility(jobId, isPublic),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.job(jobId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.jobs() });
    },
    onError
  });
}

export function useSetModelClassMapping(jobId: string, onSaved: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mapping: Parameters<typeof setModelClassMapping>[1]) => setModelClassMapping(jobId, mapping),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.job(jobId) });
      onSaved();
    }
  });
}

/** Reads a job and its figures again, after tasks were imported into it. */
export function useRefreshJob(jobId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.job(jobId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.jobStats(jobId) });
  };
}
