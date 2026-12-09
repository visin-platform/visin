import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { evaluationService, suiteService } from '../services/evaluationService';
import type { LeaderboardPageQuery, SubmissionPolicy, Suite } from '../types/evaluation';
import { queryKeys } from './keys';

export const useSuite = (slug: string | undefined, version: string, enabled = true) =>
  useQuery({ queryKey: queryKeys.suite(slug, version), queryFn: () => suiteService.get(slug!, version), enabled });

export const useSuiteList = () =>
  useQuery({ queryKey: queryKeys.suites(), queryFn: () => suiteService.list({ limit: 100 }) });

/** The suites a result can be promoted into. */
export const usePromotableSuites = () =>
  useQuery({ queryKey: queryKeys.suites('promote'), queryFn: () => suiteService.list({ limit: 100 }) });

export const useSuiteLeaderboard = (
  slug: string,
  version: string,
  page: number,
  unrankedPage: number,
  observed: boolean
) =>
  useQuery({
    queryKey: queryKeys.leaderboard(slug, version, page, unrankedPage, observed),
    queryFn: () =>
      suiteService.leaderboard(slug, version, {
        page,
        unrankedPage,
        ...(observed ? { evidence: 'observed' as const } : {})
      } satisfies LeaderboardPageQuery)
  });

export const useSubmissions = (suite: Suite) =>
  useQuery({
    queryKey: queryKeys.suiteSubmissions(suite.slug, suite.version),
    queryFn: () => suiteService.submissions(suite.slug, String(suite.version)),
    retry: false
  });

/** Who may submit to a suite, and what is done with what they submitted. */
export function useSuiteModeration(suite: Suite, onHidden: () => void) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.suiteSubmissions(suite.slug, suite.version) });
    queryClient.invalidateQueries({ queryKey: queryKeys.suite(suite.slug, String(suite.version)) });
    queryClient.invalidateQueries({ queryKey: queryKeys.publicLeaderboard() });
    queryClient.invalidateQueries({ queryKey: queryKeys.publicLeaderboards() });
    queryClient.invalidateQueries({ queryKey: queryKeys.recordedLeaderboard() });
    queryClient.invalidateQueries({ queryKey: queryKeys.evaluation() });
  };
  const policy = useMutation({
    mutationFn: (submissions: SubmissionPolicy) =>
      suiteService.update(suite.slug, String(suite.version), { submissions }),
    onSuccess: refresh
  });
  const approve = useMutation({ mutationFn: (id: string) => evaluationService.approve(id), onSuccess: refresh });
  const unhide = useMutation({ mutationFn: (id: string) => evaluationService.unhide(id), onSuccess: refresh });
  const hide = useMutation({
    mutationFn: ({ id, why }: { id: string; why: string }) => evaluationService.hide(id, why),
    onSuccess: () => {
      onHidden();
      refresh();
    }
  });
  return { policy, approve, unhide, hide };
}
