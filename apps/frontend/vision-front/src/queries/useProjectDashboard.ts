import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/projectService';
import { trainingService } from '../services/trainingService';
import { runEvaluationService } from '../services/runEvaluationService';
import { benchmarkService } from '../services/benchmarkService';
import type { ProjectTabKey } from '../components/project/projectTabs';
import { anyRunning, pollWhileRunning } from '../utils/liveRuns';
import { queryKeys } from './keys';

type TrainingSortColumn =
  'name' | 'createdAt' | 'updatedAt' | 'status' | 'totalTime' | 'cpuCost' | 'gpuCost' | 'totalCost' | 'epochCount';

/** The most evaluations the project's Evaluations tab loads, newest first. */
const PROJECT_TESTS_LIMIT = 500;
/** The same, for benchmarks, which the tab groups by device. */
const PROJECT_BENCHMARKS_LIMIT = 500;

export const useProjectDashboard = (projectId: string | undefined, tab: ProjectTabKey) => {
  const queryClient = useQueryClient();

  // Table state
  const [page, setPage] = useState(0);
  const [livePaused, setLivePaused] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [sortBy, setSortBy] = useState<TrainingSortColumn>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Project query
  const {
    data: projectResponse,
    isLoading: isProjectLoading,
    error: projectError
  } = useQuery({
    queryKey: queryKeys.project(projectId),
    queryFn: () => projectService.getProjectById(projectId!),
    enabled: !!projectId
  });

  // Stats query
  const { data: statsResponse, isLoading: isStatsLoading } = useQuery({
    queryKey: queryKeys.projectStats(projectId),
    queryFn: () => trainingService.getTrainingStats({ projectId: projectResponse?.data?._id }),
    enabled: !!projectResponse?.data
  });

  // Dashboard stats query
  const { data: dashboardStatsResponse, isLoading: isDashboardStatsLoading } = useQuery({
    queryKey: queryKeys.projectDashboardStats(projectId),
    queryFn: () => projectService.getProjectDashboardStats(projectResponse!.data!._id),
    enabled: !!projectResponse?.data
  });

  // Full trainings query
  const {
    data: fullTrainingsResponse,
    isLoading: isFullTrainingsLoading,
    refetch: refetchTrainings
  } = useQuery({
    queryKey: queryKeys.projectTrainingsFull(projectId, page, rowsPerPage, sortBy, sortOrder),
    queryFn: () =>
      trainingService.getTrainings({
        projectId: projectResponse?.data?._id,
        page: page + 1,
        limit: rowsPerPage,
        sortBy,
        order: sortOrder
      }),
    enabled: !!projectResponse?.data && tab === 'trainings',
    refetchOnReconnect: !livePaused,
    refetchInterval:
      !livePaused &&
      pollWhileRunning(
        (response: Awaited<ReturnType<typeof trainingService.getTrainings>> | undefined) => response?.data?.trainings
      )
  });

  // Evaluations query: every evaluation of the project, up to a cap, because the tab ranks runs by their
  // best test and a page of them cannot say which run that is.
  const {
    data: evaluationsResponse,
    isLoading: isEvaluationsLoading,
    error: evaluationsError
  } = useQuery({
    queryKey: queryKeys.projectEvaluations(projectId),
    queryFn: () =>
      runEvaluationService.list({
        projectId: projectResponse?.data?._id,
        page: 1,
        limit: PROJECT_TESTS_LIMIT
      }),
    enabled: !!projectResponse?.data && tab === 'evaluations'
  });

  // Benchmarks query
  const {
    data: benchmarksResponse,
    isLoading: isBenchmarksLoading,
    error: benchmarksError
  } = useQuery({
    queryKey: queryKeys.projectBenchmarks(projectId),
    queryFn: () =>
      benchmarkService.getBenchmarks({
        projectId: projectResponse?.data?._id,
        page: 1,
        limit: PROJECT_BENCHMARKS_LIMIT
      }),
    enabled: !!projectResponse?.data && tab === 'benchmarks'
  });

  // Pagination handlers
  const handlePageChange = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (column: TrainingSortColumn) => {
    const isAsc = sortBy === column && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(column);
  };

  const invalidateProjectQueries = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.project(projectId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.projectDashboardStats(projectId) });
  };

  // Offered while there is something that moves, and for as long as it is held still.
  const toggleLive =
    anyRunning(fullTrainingsResponse?.data?.trainings) || livePaused
      ? () => {
          setLivePaused(!livePaused);
          if (livePaused) void refetchTrainings();
        }
      : undefined;

  return {
    livePaused,
    toggleLive,
    // Data
    project: projectResponse?.data,
    stats: statsResponse?.data,
    dashboardStats: dashboardStatsResponse?.data,
    fullTrainings: fullTrainingsResponse?.data,
    evaluations: evaluationsResponse,
    benchmarks: benchmarksResponse,

    // Loading states
    isProjectLoading,
    isStatsLoading,
    isDashboardStatsLoading,
    isFullTrainingsLoading,
    isEvaluationsLoading,
    isBenchmarksLoading,

    // Errors
    projectError,
    evaluationsError,
    benchmarksError,

    // Pagination state
    page,
    rowsPerPage,
    sortBy,
    sortOrder,

    // Pagination handlers
    handlePageChange,
    handleRowsPerPageChange,
    handleSort,

    // Utilities
    invalidateProjectQueries
  };
};
