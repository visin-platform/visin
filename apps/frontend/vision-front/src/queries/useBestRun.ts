import { useQuery } from '@tanstack/react-query';
import { getBestRun } from '../services/bestRunService';
import { queryKeys } from './keys';

export const useBestRun = (projectId?: string, datasetId?: string) =>
  useQuery({
    queryKey: queryKeys.bestRun(projectId ?? null, datasetId ?? null),
    queryFn: () => getBestRun({ projectId, datasetId }),
    retry: false
  });
