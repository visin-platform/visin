import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { unwrap, type ApiResponse } from '@visin/frontend-core';
import { visionApi } from '../config/visionApi';
import { sendSampleRun, startSampleRun, type SampleRunProgress } from '../utils/sampleRun';
import { queryKeys } from './keys';

export interface FirstRun {
  run?: { _id: string; name: string };
  /** Whether the project had no run when this was first read, so that one arriving can be announced. */
  sawEmpty: boolean;
}

/** The project's first run that is not the sample one, looked for until it arrives. */
export function useFirstRun(projectId: string, sampleTag: string) {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.firstRealRun(projectId);
  return useQuery({
    queryKey,
    queryFn: async (): Promise<FirstRun> => {
      const response = await visionApi.get<ApiResponse<{ trainings: { _id: string; name: string }[] }>>('/trainings', {
        params: { projectId, excludeTags: sampleTag, limit: 1 }
      });
      const run = unwrap(response).trainings[0];
      const previous = queryClient.getQueryData<FirstRun>(queryKey);
      return { run, sawEmpty: Boolean(previous?.sawEmpty) || !run };
    },
    // Waiting for the script: a run shows up here within a few seconds of arriving.
    refetchInterval: (query) => (query.state.data?.run ? false : 5000)
  });
}

/** Sends the sample run, picking up where an interrupted send stopped. */
export const useSendSampleRun = (
  projectId: string,
  progress: SampleRunProgress | null,
  onProgress: (progress: SampleRunProgress) => void,
  onSent: (trainingId: string) => void
) =>
  useMutation({
    mutationFn: () => sendSampleRun(projectId, progress ?? startSampleRun(), onProgress),
    onSuccess: (done) => onSent(done.trainingId!)
  });
