import { visionApi } from '../config/visionApi';
import {
  Epoch,
  CreateEpochData,
  ApiResponse,
  EpochsPaginatedResponse
} from '../types';

export type UploadEpochData = CreateEpochData & { _id?: string };

export const epochService = {
  // Get epochs by training
  async getEpochsByTraining(trainingId: string, params?: {
    page?: number;
    limit?: number;
    sortBy?: string;
    order?: 'asc' | 'desc';
  }): Promise<EpochsPaginatedResponse> {
    return visionApi.get<EpochsPaginatedResponse>(`/epochs/training/${trainingId}`, { params });
  },

  // Get epoch by ID
  async getEpochById(id: string): Promise<ApiResponse<Epoch>> {
    return visionApi.get<ApiResponse<Epoch>>(`/epochs/${id}`);
  },

  // Get epoch by UUID
  async getEpochByUuid(uuid: string): Promise<ApiResponse<Epoch>> {
    return visionApi.get<ApiResponse<Epoch>>(`/epochs/uuid/${uuid}`);
  },

  // Create epoch
  async createEpoch(epochData: CreateEpochData): Promise<ApiResponse<Epoch>> {
    return visionApi.post<ApiResponse<Epoch>>('/epochs', epochData);
  },

  // Upload epoch from JSON file
  async uploadEpoch(epochData: UploadEpochData, trainingId?: string): Promise<ApiResponse<Epoch>> {
    const payload = trainingId 
      ? { ...epochData, trainingId }
      : epochData;
    return visionApi.post<ApiResponse<Epoch>>('/epochs/upload', payload);
  },

  // Create multiple epochs (batch)
  async createEpochsBatch(epochs: CreateEpochData[]): Promise<ApiResponse<Epoch[]>> {
    return visionApi.post<ApiResponse<Epoch[]>>('/epochs/batch', { epochs });
  },

  // Update epoch
  async updateEpoch(id: string, epochData: Partial<CreateEpochData>): Promise<ApiResponse<Epoch>> {
    return visionApi.put<ApiResponse<Epoch>>(`/epochs/${id}`, epochData);
  },

  // Upload or update epoch (smart method)
  async uploadOrUpdateEpoch(epochData: UploadEpochData, trainingId?: string): Promise<ApiResponse<Epoch>> {
    const payload = trainingId 
      ? { ...epochData, trainingId }
      : epochData;

    // Check if epoch has an ID
    const epochId = payload._id || payload.epoch_uuid;

    if (epochId) {
      // Try to update first
      try {
        return await this.updateEpoch(epochId, payload);
      } catch {
        // If update fails (epoch not found), create new
        return await this.uploadEpoch(payload, trainingId);
      }
    } else {
      // No ID, create new epoch
      return await this.uploadEpoch(payload, trainingId);
    }
  },

  // Delete epoch
  async deleteEpoch(id: string): Promise<ApiResponse<void>> {
    return visionApi.delete<ApiResponse<void>>(`/epochs/${id}`);
  }
};
