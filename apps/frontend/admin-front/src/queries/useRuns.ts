import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { admin } from '../services/admin';
import { queryKeys } from './keys';

export interface Run {
  _id: string;
  userId: string;
  name: string;
  model: string;
  state: string;
  createdAt: string;
  inputTokens?: number;
  outputTokens?: number;
}
export interface Usage {
  _id: { userId: string; provider: string; model: string; currency?: string; kind?: string };
  calls: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
  uncertain: number;
  unpriced: number;
}
export interface GuestBudget {
  requestsToday: number;
  reservedTodayMicros: number;
  reservedMonthMicros: number;
  dailyCeilingMicros: number;
  monthlyCeilingMicros: number;
  currency?: string;
}
interface Report {
  runs: Run[];
  usage: Usage[];
  note: string;
  guestBudget: GuestBudget;
}

/** Vivi's recent questions and what they cost, for everyone or one account; refreshed while the page is open. */
export function useRuns(userId: string) {
  const [livePaused, setLivePaused] = useState(false);
  const query = useQuery({
    queryKey: queryKeys.adminRuns(userId),
    queryFn: () => admin<Report>(`/vivi/admin/runs${userId ? `?userId=${encodeURIComponent(userId)}` : ''}`),
    refetchOnReconnect: !livePaused,
    refetchInterval: livePaused ? false : 10000
  });
  const toggleLive = () => {
    setLivePaused(!livePaused);
    if (livePaused) void query.refetch();
  };
  return { query, livePaused, toggleLive };
}

export function useCancelRun() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => admin(`/vivi/admin/runs/${id}/cancel`, 'POST'),
    onSuccess: () => cache.invalidateQueries({ queryKey: queryKeys.adminRuns() })
  });
}
