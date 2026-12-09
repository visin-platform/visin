import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

vi.mock('../services/trainingService', () => ({
  trainingService: { getTrainingWithEpochs: vi.fn() }
}));
vi.mock('../services/configService', () => ({
  configService: { getConfigById: vi.fn() }
}));
vi.mock('../services/runEvaluationService', () => ({
  runEvaluationService: { list: vi.fn() }
}));

import { trainingService } from '../services/trainingService';
import { configService } from '../services/configService';
import { runEvaluationService } from '../services/runEvaluationService';
import { useTrainingDetail } from './useTrainingDetail';

const mockedTraining = vi.mocked(trainingService);
const mockedConfig = vi.mocked(configService);
const mockedRunEvaluation = vi.mocked(runEvaluationService);

const makeWrapper = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return ({ children }: { children: ReactNode }) => <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
};

describe('useTrainingDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedRunEvaluation.list.mockResolvedValue({
      success: true,
      data: { evaluations: [], pagination: {} as any }
    });
  });

  it('does not query when id is undefined', () => {
    renderHook(() => useTrainingDetail(undefined), { wrapper: makeWrapper() });
    expect(mockedTraining.getTrainingWithEpochs).not.toHaveBeenCalled();
  });

  it('loads training + epochs and skips config fetch when there is no configId', async () => {
    mockedTraining.getTrainingWithEpochs.mockResolvedValue({
      success: true,
      data: { training: { _id: 't1', uuid: 'uuid-1' } as any, epochs: [{ epoch: 1 }] as any }
    });

    const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.training?._id).toBe('t1');
    expect(result.current.epochs).toHaveLength(1);
    expect(mockedConfig.getConfigById).not.toHaveBeenCalled();
    expect(result.current.config).toBeNull();
  });

  it('fetches the config when the training has a configId', async () => {
    mockedTraining.getTrainingWithEpochs.mockResolvedValue({
      success: true,
      data: { training: { _id: 't1', uuid: 'uuid-1', configId: 'c1' } as any, epochs: [] }
    });
    mockedConfig.getConfigById.mockResolvedValue({ success: true, data: { _id: 'c1' } as any });

    const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.training?._id).toBe('t1'));
    await waitFor(() => expect(mockedConfig.getConfigById).toHaveBeenCalledWith('c1'));
    await waitFor(() => expect(result.current.config).toEqual({ _id: 'c1' }));
  });

  it('groups test results by epoch and auto-selects the first available epoch', async () => {
    mockedTraining.getTrainingWithEpochs.mockResolvedValue({
      success: true,
      data: { training: { _id: 't1', uuid: 'uuid-1' } as any, epochs: [] }
    });
    mockedRunEvaluation.list.mockResolvedValue({
      success: true,
      data: {
        evaluations: [
          { _id: 'tr1', epoch: 2 },
          { _id: 'tr2', epoch: 1 },
          { _id: 'tr3', epoch: 1 }
        ] as any,
        pagination: {} as any
      }
    });

    const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.training?._id).toBe('t1'));
    await waitFor(() => expect(result.current.availableEpochs).toEqual([1, 2]));

    expect(result.current.selectedTestEpoch).toBe(1);
    expect(result.current.evaluations).toHaveLength(2);
    expect(result.current.allEvaluations).toHaveLength(3);
  });

  it('updates displayed evaluations when selectedTestEpoch changes', async () => {
    mockedTraining.getTrainingWithEpochs.mockResolvedValue({
      success: true,
      data: { training: { _id: 't1', uuid: 'uuid-1' } as any, epochs: [] }
    });
    mockedRunEvaluation.list.mockResolvedValue({
      success: true,
      data: {
        evaluations: [
          { _id: 'tr1', epoch: 2 },
          { _id: 'tr2', epoch: 1 }
        ] as any,
        pagination: {} as any
      }
    });

    const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });
    await waitFor(() => expect(result.current.training?._id).toBe('t1'));
    await waitFor(() => expect(result.current.selectedTestEpoch).toBe(1));

    act(() => {
      result.current.setSelectedTestEpoch(2);
    });

    await waitFor(() => expect(result.current.evaluations[0]?._id).toBe('tr1'));
  });

  it('resets state when the test results fetch fails', async () => {
    mockedTraining.getTrainingWithEpochs.mockResolvedValue({
      success: true,
      data: { training: { _id: 't1', uuid: 'uuid-1' } as any, epochs: [] }
    });
    mockedRunEvaluation.list.mockRejectedValue(new Error('boom'));

    const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.training?._id).toBe('t1'));
    await waitFor(() => expect(mockedRunEvaluation.list).toHaveBeenCalled());
    await waitFor(() => expect(result.current.evaluationsLoading).toBe(false));
    expect(result.current.evaluations).toEqual([]);
    expect(result.current.availableEpochs).toEqual([]);
    expect(result.current.selectedTestEpoch).toBeNull();
  });

  describe('a run that is training', () => {
    const response = (status: string, epochs: number) => ({
      success: true,
      data: {
        training: { _id: 't1', uuid: 'uuid-1', status } as any,
        epochs: Array.from({ length: epochs }, (_, i) => ({ epoch: i + 1 })) as any
      }
    });

    it('is read again as it goes, so its curves grow without a reload, and left alone once it finishes', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        mockedTraining.getTrainingWithEpochs
          .mockResolvedValueOnce(response('running', 1))
          .mockResolvedValueOnce(response('running', 2))
          .mockResolvedValue(response('completed', 3));
        const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });
        await waitFor(() => expect(result.current.epochs).toHaveLength(1));

        await act(async () => void vi.advanceTimersByTime(4100));
        await waitFor(() => expect(result.current.epochs).toHaveLength(2));
        await act(async () => void vi.advanceTimersByTime(4100));
        await waitFor(() => expect(result.current.epochs).toHaveLength(3));
        expect(result.current.training?.status).toBe('completed');

        const calls = mockedTraining.getTrainingWithEpochs.mock.calls.length;
        await act(async () => void vi.advanceTimersByTime(60_000));
        expect(mockedTraining.getTrainingWithEpochs.mock.calls.length).toBe(calls);
      } finally {
        vi.useRealTimers();
      }
    });

    it('never polls a run that is not training', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        mockedTraining.getTrainingWithEpochs.mockResolvedValue(response('completed', 2));
        const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });
        await waitFor(() => expect(result.current.epochs).toHaveLength(2));
        await act(async () => void vi.advanceTimersByTime(60_000));
        expect(mockedTraining.getTrainingWithEpochs).toHaveBeenCalledTimes(1);
        expect(mockedRunEvaluation.list).toHaveBeenCalledTimes(1);
      } finally {
        vi.useRealTimers();
      }
    });

    it('also looks for its test results as it goes', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        mockedTraining.getTrainingWithEpochs.mockResolvedValue(response('running', 1));
        const { result } = renderHook(() => useTrainingDetail('t1'), { wrapper: makeWrapper() });
        await waitFor(() => expect(mockedRunEvaluation.list).toHaveBeenCalledTimes(1));
        await act(async () => void vi.advanceTimersByTime(8100));
        await waitFor(() => expect(mockedRunEvaluation.list.mock.calls.length).toBeGreaterThan(1));
        expect(result.current.training?.status).toBe('running');
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
