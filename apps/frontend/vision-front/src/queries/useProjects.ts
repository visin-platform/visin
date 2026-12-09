import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { OwnerRef } from '@visin/frontend-core';
import { useAuth } from '../contexts/AuthContext';
import { projectService } from '../services/projectService';
import type { UpdateProjectData } from '../types/Project';
import { queryKeys } from './keys';

interface Handlers {
  onSuccess: () => void;
  onError?: (error: Error) => void;
}

type ProjectQuery = NonNullable<Parameters<typeof projectService.getProjects>[0]>;

export function useProjectList(
  sortBy: ProjectQuery['sortBy'],
  sortOrder: ProjectQuery['sortOrder'],
  search: string | undefined
) {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.projects(user?.id, sortBy, sortOrder, search),
    queryFn: () => projectService.getProjects({ sortBy, sortOrder, search })
  });
}

export const useProject = (id: string | undefined) =>
  useQuery({
    queryKey: queryKeys.project(id),
    queryFn: () => projectService.getProjectById(id!),
    enabled: Boolean(id)
  });

/** Every project the viewer can pick from, kept a while: the list changes rarely. */
export const useAllProjects = (enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.projects('all'),
    queryFn: () => projectService.getProjects(),
    staleTime: 5 * 60 * 1000,
    enabled
  });

/** Reads the project and every list that shows it again, after it was changed. */
function useRefreshProject() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.projects() });
    queryClient.invalidateQueries({ queryKey: queryKeys.project() });
    queryClient.invalidateQueries({ queryKey: queryKeys.writeCapabilities() });
  };
}

export function useUpdateProject(projectId: string, { onSuccess, onError }: Handlers) {
  const refresh = useRefreshProject();
  return useMutation({
    mutationFn: (data: UpdateProjectData) => projectService.updateProject(projectId, data),
    onSuccess: () => {
      refresh();
      onSuccess();
    },
    onError
  });
}

export function useTransferProject(projectId: string, { onSuccess, onError }: Handlers) {
  const refresh = useRefreshProject();
  return useMutation({
    mutationFn: (owner: OwnerRef) => projectService.transferProject(projectId, owner),
    onSuccess: () => {
      refresh();
      onSuccess();
    },
    onError
  });
}

export function useDeleteProject(projectId: string | undefined, { onSuccess, onError }: Handlers) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      if (!projectId) throw new Error('No project id');
      return projectService.deleteProject(projectId);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.project(projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects() });
      onSuccess();
    },
    onError
  });
}

/** Reads a project's runs and the figures over them again, after one was changed or deleted. */
export function useRefreshProjectRuns(projectId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.projectTrainingsFull(projectId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.projectStats(projectId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.projectDashboardStats(projectId) });
  };
}

/** Reads the benchmark lists and the dashboard figures again, after a benchmark was deleted. */
export function useRefreshProjectBenchmarks() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.projectBenchmarks() });
    queryClient.invalidateQueries({ queryKey: queryKeys.projectDashboardStats() });
  };
}
