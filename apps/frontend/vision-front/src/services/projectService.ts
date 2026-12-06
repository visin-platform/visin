import { unwrap } from '@visin/frontend-core';
import type { OwnerGroup, OwnerRef } from '@visin/frontend-core';
import { visionApi } from '../config/visionApi';
import { Project, CreateProjectData, UpdateProjectData } from '../types/Project';
import { ApiResponse } from '../types';

export interface ProjectDashboardStats {
  trainingStats: {
    totalTrainings: number;
    totalTime: number;
    totalEpochs: number;
    avgEpochTime: number;
    totalCpuCost: number;
    totalGpuCost: number;
    totalCost: number;
  };
  testResultsCount: number;
  visualizationsCount: number;
  benchmarksCount: number;
}

export const projectService = {
  async getGroups(): Promise<OwnerGroup[]> {
    return unwrap(await visionApi.get<ApiResponse<OwnerGroup[]>>('/write-capabilities/groups'));
  },

  async getTrash(): Promise<ApiResponse<Project[]>> {
    return visionApi.get<ApiResponse<Project[]>>('/projects/trash');
  },

  async restoreProject(id: string): Promise<ApiResponse<Project>> {
    return visionApi.post<ApiResponse<Project>>(`/projects/${id}/restore`);
  },

  async deleteProjectForever(id: string): Promise<ApiResponse<void>> {
    return visionApi.delete<ApiResponse<void>>(`/projects/${id}/permanent`);
  },

  async transferProject(id: string, owner: OwnerRef): Promise<ApiResponse<Project>> {
    return visionApi.put<ApiResponse<Project>>(`/projects/${id}/owner`, { owner });
  },

  // Get all projects
  async getProjects(params?: {
    search?: string;
    owner?: string;
    access?: 'contribute';
    sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'lastActivityAt';
    sortOrder?: 'asc' | 'desc';
  }): Promise<ApiResponse<Project[]>> {
    return visionApi.get<ApiResponse<Project[]>>('/projects', { params });
  },

  // Get project by ID
  async getProjectById(id: string): Promise<ApiResponse<Project>> {
    return visionApi.get<ApiResponse<Project>>(`/projects/${id}`);
  },

  // Get project dashboard stats
  async getProjectDashboardStats(id: string): Promise<ApiResponse<ProjectDashboardStats>> {
    return visionApi.get<ApiResponse<ProjectDashboardStats>>(`/projects/${id}/dashboard-stats`);
  },

  // Create project
  async createProject(projectData: CreateProjectData): Promise<ApiResponse<Project>> {
    return visionApi.post<ApiResponse<Project>>('/projects', projectData);
  },

  // Update project
  async updateProject(id: string, projectData: UpdateProjectData): Promise<ApiResponse<Project>> {
    return visionApi.put<ApiResponse<Project>>(`/projects/${id}`, projectData);
  },

  // Delete project
  async deleteProject(id: string): Promise<ApiResponse<void>> {
    return visionApi.delete<ApiResponse<void>>(`/projects/${id}`);
  }
};
