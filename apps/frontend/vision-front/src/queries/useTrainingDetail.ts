import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { trainingService } from '../services/trainingService';
import { configService } from '../services/configService';
import { runEvaluationService } from '../services/runEvaluationService';
import { RunEvaluation } from '../types/index';
import { LIVE_POLL_MS, pollWhileRunning } from '../utils/liveRuns';
import { queryKeys } from './keys';

export const useTrainingDetail = (id: string | undefined, live = true) => {
  const [selectedTestEpoch, setSelectedTestEpoch] = useState<number | null>(null);

  const {
    data,
    isLoading,
    error,
    refetch: refetchTraining
  } = useQuery({
    queryKey: queryKeys.training(id),
    queryFn: () => trainingService.getTrainingWithEpochs(id!),
    enabled: !!id,
    // A run that is training is read again as it goes, so its curves grow on screen; one that is not is left alone.
    refetchOnReconnect: live,
    refetchInterval:
      live &&
      pollWhileRunning((response: Awaited<ReturnType<typeof trainingService.getTrainingWithEpochs>> | undefined) =>
        response?.data?.training ? [response.data.training] : undefined
      )
  });

  const training = data?.data?.training;
  const epochs = data?.data?.epochs || [];

  const { data: configData, isLoading: configLoading } = useQuery({
    queryKey: queryKeys.config(training?.configId),
    queryFn: () => configService.getConfigById(training!.configId!),
    enabled: !!training?.configId
  });
  const config = configData?.data ?? null;

  const {
    data: evaluationsResponse,
    isLoading: evaluationsLoading,
    refetch: refetchEvaluations
  } = useQuery({
    queryKey: queryKeys.evaluations(training?.uuid),
    queryFn: () =>
      runEvaluationService.list({
        training_uuid: training!.uuid,
        limit: 1000
      }),
    enabled: !!training?.uuid,
    // Test results come after training, but a run being watched should not need a reload to show the first ones.
    refetchOnReconnect: live,
    refetchInterval: live && training?.status === 'running' ? LIVE_POLL_MS * 2 : false
  });

  const allEvaluations = useMemo(
    () => evaluationsResponse?.data.evaluations ?? [],
    [evaluationsResponse?.data.evaluations]
  );

  const { evaluationsMap, availableEpochs } = useMemo(() => {
    const resultsByEpoch: { [epoch: number]: RunEvaluation[] } = {};
    const epochsWithResults: number[] = [];

    allEvaluations.forEach((evaluation: RunEvaluation) => {
      const epochNumber = evaluation.epoch;
      if (!resultsByEpoch[epochNumber]) {
        resultsByEpoch[epochNumber] = [];
        epochsWithResults.push(epochNumber);
      }
      resultsByEpoch[epochNumber].push(evaluation);
    });

    return {
      evaluationsMap: resultsByEpoch,
      availableEpochs: epochsWithResults.sort((a, b) => a - b)
    };
  }, [allEvaluations]);

  // Update test results when selected epoch changes
  useEffect(() => {
    setSelectedTestEpoch((currentEpoch) =>
      currentEpoch && availableEpochs.includes(currentEpoch) ? currentEpoch : (availableEpochs[0] ?? null)
    );
  }, [availableEpochs]);

  const evaluations = selectedTestEpoch ? (evaluationsMap[selectedTestEpoch] ?? []) : [];

  const refetch = useCallback(() => {
    refetchTraining();
    refetchEvaluations();
  }, [refetchTraining, refetchEvaluations]);

  return {
    training,
    epochs,
    isLoading,
    error,
    refetch,
    config,
    configLoading,
    evaluations,
    allEvaluations,
    evaluationsLoading,
    selectedTestEpoch,
    setSelectedTestEpoch,
    availableEpochs
  };
};
