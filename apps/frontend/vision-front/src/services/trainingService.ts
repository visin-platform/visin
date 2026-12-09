import { visionApi } from '../config/visionApi';
import {
  Training,
  CreateTrainingData,
  TrainingWithEpochs,
  ApiResponse,
  TrainingsPaginatedResponse,
  TrainingComparisonResponse,
  DeletedTrainingsResponse
} from '../types';

export interface CurrencyCostTotal {
  currency: string;
  totalCpuCost: number;
  totalGpuCost: number;
  totalCost: number;
}

export interface CostCoverage {
  pricedTrainings: number;
  unpricedTrainings: number;
  /** Measured durations in seconds. */
  pricedTime: number;
  unpricedTime: number;
}

export interface TrainingStats {
  totalTrainings: number;
  /** how many of them are inference runs; absent from older servers */
  inferenceTrainings?: number;
  totalTime: number;
  totalEpochs: number;
  avgEpochTime: number;
  /** Scalar costs exist only when all priced runs use one currency. */
  totalCpuCost?: number;
  totalGpuCost?: number;
  totalCost?: number;
  /** ISO code for the scalar costs. No cross-currency scalar is returned. */
  currency?: string;
  /** Estimates at current project rates. Optional for older server versions. */
  costTotalsByCurrency?: CurrencyCostTotal[];
  costCoverage?: CostCoverage;
  filters: {
    status: string | null;
    datasetId: string | null;
    projectId: string | null;
  };
}

export const trainingService = {
  // Get all trainings
  async getTrainings(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'pending' | 'running' | 'completed' | 'failed';
    datasetId?: string;
    projectId?: string;
    tags?: string[];
    excludeTags?: string[];
    ids?: string[];
    sortBy?: string;
    order?: 'asc' | 'desc';
  }): Promise<TrainingsPaginatedResponse> {
    return visionApi.get<TrainingsPaginatedResponse>('/trainings', { params });
  },

  // Get training by ID
  async getTrainingById(id: string): Promise<ApiResponse<Training>> {
    return visionApi.get<ApiResponse<Training>>(`/trainings/${id}`);
  },

  // Get training by UUID
  async getTrainingByUuid(uuid: string): Promise<ApiResponse<Training>> {
    return visionApi.get<ApiResponse<Training>>(`/trainings/uuid/${uuid}`);
  },

  // Get training with all epochs
  async getTrainingWithEpochs(
    id: string,
    params?: {
      sortBy?: string;
      order?: 'asc' | 'desc';
    }
  ): Promise<ApiResponse<TrainingWithEpochs>> {
    return visionApi.get<ApiResponse<TrainingWithEpochs>>(`/trainings/${id}/epochs`, { params });
  },

  // Get training statistics
  async getTrainingStats(params?: {
    status?: 'pending' | 'running' | 'completed' | 'failed';
    datasetId?: string;
    projectId?: string;
    tags?: string[];
  }): Promise<ApiResponse<TrainingStats>> {
    return visionApi.get<ApiResponse<TrainingStats>>('/trainings/stats', { params });
  },

  // Every tag in use on the runs the caller can see, for the tag pickers.
  // A `distinct` on the server: the pickers used to list 1000 trainings —
  // epoch aggregation and costing included — and collect the tags client-side.
  async getTrainingTags(): Promise<ApiResponse<string[]>> {
    return visionApi.get<ApiResponse<string[]>>('/trainings/tags');
  },

  // Compare multiple trainings
  async compareTrainings(trainingIds: string[]): Promise<ApiResponse<TrainingComparisonResponse>> {
    return visionApi.post<ApiResponse<TrainingComparisonResponse>>('/trainings/compare', { trainingIds });
  },

  // Create training
  async createTraining(trainingData: CreateTrainingData): Promise<ApiResponse<Training>> {
    return visionApi.post<ApiResponse<Training>>('/trainings', trainingData);
  },

  // Update training
  async updateTraining(id: string, trainingData: Partial<CreateTrainingData>): Promise<ApiResponse<Training>> {
    return visionApi.put<ApiResponse<Training>>(`/trainings/${id}`, trainingData);
  },

  // Delete training
  async deleteTraining(id: string): Promise<ApiResponse<void>> {
    return visionApi.delete<ApiResponse<void>>(`/trainings/${id}`);
  },

  // Deleted trainings the caller could restore, most recently deleted first
  async getDeletedTrainings(params?: { page?: number; limit?: number }): Promise<DeletedTrainingsResponse> {
    return visionApi.get<DeletedTrainingsResponse>('/trainings/deleted', { params });
  },

  // Restore a deleted training with the epochs and test results its delete removed
  async restoreTraining(id: string): Promise<ApiResponse<Training>> {
    return visionApi.post<ApiResponse<Training>>(`/trainings/${id}/restore`);
  }
};
