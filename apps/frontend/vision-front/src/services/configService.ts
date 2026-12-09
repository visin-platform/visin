import { visionApi } from '../config/visionApi';
import { Config, CreateConfigData, ApiResponse, ConfigsPaginatedResponse } from '../types';

export const configService = {
  // Get all configs
  async getAllConfigs(params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    order?: 'asc' | 'desc';
  }): Promise<ConfigsPaginatedResponse> {
    return visionApi.get<ConfigsPaginatedResponse>(`/configs`, { params });
  },

  // Get configs by training
  async getConfigsByTraining(
    trainingId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: string;
      order?: 'asc' | 'desc';
    }
  ): Promise<ConfigsPaginatedResponse> {
    return visionApi.get<ConfigsPaginatedResponse>(`/trainings/${trainingId}/configs`, { params });
  },

  // Get config by ID
  async getConfigById(id: string): Promise<ApiResponse<Config>> {
    return visionApi.get<ApiResponse<Config>>(`/configs/${id}`);
  },

  // Get config by UUID
  async getConfigByUuid(uuid: string): Promise<ApiResponse<Config>> {
    return visionApi.get<ApiResponse<Config>>(`/configs/uuid/${uuid}`);
  },

  // Create config
  async createConfig(configData: CreateConfigData): Promise<ApiResponse<Config>> {
    return visionApi.post<ApiResponse<Config>>('/configs', configData);
  },

  // Upload config from JSON file
  async uploadConfig(configData: CreateConfigData): Promise<ApiResponse<Config>> {
    return visionApi.post<ApiResponse<Config>>('/configs/upload', configData);
  },

  // Create multiple configs (batch)
  async createConfigsBatch(configs: CreateConfigData[]): Promise<ApiResponse<Config[]>> {
    return visionApi.post<ApiResponse<Config[]>>('/configs/batch', { configs });
  }
};
