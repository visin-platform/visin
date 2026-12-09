import { useQuery } from '@tanstack/react-query';
import { fetchRecordedLeaderboard, type Verification } from '../services/leaderboard';
import { queryKeys } from './keys';

export const useRecordedLeaderboard = (apiUrl: string, verification: Verification) =>
  useQuery({
    queryKey: queryKeys.recordedLeaderboardPreview(apiUrl, verification),
    queryFn: ({ signal }) => fetchRecordedLeaderboard(apiUrl, verification, signal)
  });
