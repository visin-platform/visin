import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listDatasets, listItems } from '../services/datasetService';
import { evaluationService } from '../services/evaluationService';
import type { Evaluation, EvaluationQuery, JudgeDisagreementQuery } from '../types/evaluation';
import { queryKeys } from './keys';

export const useEvaluation = (id: string, enabled = true) =>
  useQuery({ queryKey: queryKeys.evaluation(id), queryFn: () => evaluationService.get(id), enabled });

export const useEvaluationList = (query: EvaluationQuery) =>
  useQuery({
    queryKey: queryKeys.evaluations(query),
    queryFn: () => evaluationService.list(query),
    placeholderData: (previous) => previous
  });

/** The results of one version of a judging suite, a page at a time. */
export const useJudgeEvaluations = (slug: string, version: number | undefined, page: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.judgeEvaluations(slug, version, page),
    queryFn: () => evaluationService.list({ suite: `${slug}@${version!}`, page, limit: 100 }),
    enabled
  });

/** Every run of one judge on a suite, to see how far it agrees with itself. */
export const useJudgeRepeats = (
  slug: string,
  version: number | undefined,
  checkpointKey: string | undefined,
  enabled: boolean
) =>
  useQuery({
    queryKey: queryKeys.judgeRepeats(slug, version, checkpointKey),
    queryFn: () => evaluationService.list({ suite: `${slug}@${version!}`, checkpointKey, limit: 1000 }),
    enabled
  });

export const useJudgePair = (first: string | undefined, second: string | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.judgePair(first, second),
    queryFn: () => evaluationService.compareJudges(first!, second!),
    enabled
  });

export const useJudgeDisagreements = (first: string, second: string, query: JudgeDisagreementQuery, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.judgeDisagreements(first, second, query),
    queryFn: () => evaluationService.judgeDisagreements(first, second, query),
    enabled
  });

/** The datasets a judged crop's image can be looked for in. */
export const useImageDatasets = () =>
  useQuery({ queryKey: queryKeys.judgeImageDatasets(), queryFn: () => listDatasets({ page: 1, limit: 100 }) });

/** The image a judged frame was cut from. */
export const useJudgeFrame = (datasetId: string, group: string, frame: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.judgeFrame(datasetId, group, frame),
    queryFn: () => listItems(datasetId, { group, kind: 'image', stem: frame, limit: 20 }),
    enabled,
    staleTime: 30 * 60 * 1000
  });

export function usePromoteEvaluation(onPromoted: (evaluation: Evaluation) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof evaluationService.promote>[0]) => evaluationService.promote(data),
    onSuccess: (evaluation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.leaderboard() });
      onPromoted(evaluation);
    }
  });
}

/** What someone who may manage a result does with it: publish, verify, delete. */
export function useEvaluationActions(id: string, onTrashed: () => void) {
  const queryClient = useQueryClient();
  const patch = (fields: Partial<Evaluation>) =>
    queryClient.setQueryData(queryKeys.evaluation(id), (previous: Evaluation | undefined) =>
      previous ? { ...previous, ...fields } : previous
    );
  const publication = useMutation({
    mutationFn: (publish: boolean) => (publish ? evaluationService.publish(id) : evaluationService.withdraw(id)),
    onSuccess: (updated) => {
      patch({ publishedAt: updated.publishedAt });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicLeaderboard() });
      queryClient.invalidateQueries({ queryKey: queryKeys.publicLeaderboards() });
    }
  });
  const verification = useMutation({
    mutationFn: (verified: boolean) => evaluationService.verify(id, verified),
    onSuccess: (updated) => {
      patch({ verifiedAt: updated.verifiedAt, verifiedBy: updated.verifiedBy });
      queryClient.invalidateQueries({ queryKey: queryKeys.recordedLeaderboard() });
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluations() });
    }
  });
  const trash = useMutation({
    mutationFn: () => evaluationService.trash(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.leaderboard() });
      queryClient.invalidateQueries({ queryKey: queryKeys.recordedLeaderboard() });
      onTrashed();
    }
  });
  return { publication, verification, trash };
}

/** A run's own completed evaluations. */
export const useRunSampleEvaluations = (trainingId: string) =>
  useQuery({
    queryKey: queryKeys.runSampleEvaluations(trainingId),
    queryFn: () => evaluationService.list({ trainingId, status: 'completed', limit: 20 })
  });

/** The evaluation a model's decisions are audited against. */
export const useEvaluationReference = (id: string | undefined) =>
  useQuery({
    queryKey: queryKeys.evaluationReference(id),
    queryFn: () => evaluationService.reference(id!),
    enabled: Boolean(id),
    retry: false
  });
