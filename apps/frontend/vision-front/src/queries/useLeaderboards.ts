import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { evaluationService, publicLeaderboardService } from '../services/evaluationService';
import type { RecordedLeaderboardQuery } from '../types/evaluation';
import { queryKeys } from './keys';

export function useRecordedLeaderboard({ verification, metric, direction, page, limit }: RecordedLeaderboardQuery) {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.recordedLeaderboard(user?.id, verification, metric, direction, page, limit),
    queryFn: () => evaluationService.leaderboard({ verification, metric, direction, page, ...(limit ? { limit } : {}) })
  });
}

export const usePublicLeaderboard = (slug: string, version: string, page: number, observed: boolean) =>
  useQuery({
    queryKey: queryKeys.publicLeaderboard(slug, version, page, observed),
    queryFn: () =>
      publicLeaderboardService.get(slug, version, { page, ...(observed ? { evidence: 'observed' as const } : {}) })
  });

export const usePublicLeaderboardList = (page: number) =>
  useQuery({
    queryKey: queryKeys.publicLeaderboards(page),
    queryFn: () => publicLeaderboardService.listPage({ page })
  });

export const usePublicEvaluation = (id: string) =>
  useQuery({ queryKey: queryKeys.publicEvaluation(id), queryFn: () => publicLeaderboardService.evaluation(id) });
