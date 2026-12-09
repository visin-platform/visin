import { unwrap } from '@visin/frontend-core';
import { visionApi } from '../config/visionApi';
import {
  Visualization,
  CreateVisualizationData,
  VisualizationUploadUrlRequest,
  VisualizationUploadUrlResponse,
  ApiResponse,
  VisualizationsPaginatedResponse,
  VisualizationsGroupedResponse,
  VisualizationSummary
} from '../types';

export const visualizationService = {
  // Get upload URL for visualization
  async getUploadUrl(data: VisualizationUploadUrlRequest): Promise<ApiResponse<VisualizationUploadUrlResponse>> {
    return visionApi.post<ApiResponse<VisualizationUploadUrlResponse>>('/visualizations/upload-url', data);
  },

  // Upload file to file-service using a signed URL
  async uploadFile(uploadUrl: string, file: File): Promise<void> {
    await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type
      }
    });
  },

  // Create visualization record after upload
  async createVisualization(data: CreateVisualizationData): Promise<ApiResponse<Visualization>> {
    return visionApi.post<ApiResponse<Visualization>>('/visualizations', data);
  },

  // Complete upload process (get URL, upload file, create record)
  async uploadVisualization(
    epoch_uuid: string,
    file: File,
    type: string,
    metadata?: Record<string, unknown>
  ): Promise<ApiResponse<Visualization>> {
    // Step 1: Get upload URL
    const uploadUrlResponse = await this.getUploadUrl({
      epoch_uuid,
      filename: file.name,
      type,
      mimetype: file.type
    });

    const { uploadUrl, visualization_uuid, fileId } = uploadUrlResponse.data;

    // Step 2: Upload the file using the signed URL
    await this.uploadFile(uploadUrl, file);

    // Step 3: Create visualization record
    return await this.createVisualization({
      epoch_uuid,
      visualization_uuid,
      filename: file.name,
      type,
      fileId,
      mimetype: file.type,
      size: file.size,
      metadata
    });
  },

  // Get visualizations by epoch UUID
  async getVisualizationsByEpoch(
    epoch_uuid: string,
    type?: string
  ): Promise<
    ApiResponse<{
      visualizations: Visualization[];
      total: number;
    }>
  > {
    const params = type ? { type } : {};
    return visionApi.get<ApiResponse<{ visualizations: Visualization[]; total: number }>>(
      `/visualizations/epoch/${epoch_uuid}`,
      { params }
    );
  },

  // Get visualizations by training UUID
  async getVisualizationsByTraining(
    training_uuid: string,
    params?: {
      type?: string;
      page?: number;
      limit?: number;
      projectId?: string;
      includeUrls?: boolean;
      /** With `projectId`: only this many of each run's newest frames. */
      perTraining?: number;
      /** With a training: only this epoch's images. */
      epoch?: number;
      /** With a training: only images whose file name contains this, searched across every page. */
      search?: string;
    }
  ): Promise<VisualizationsPaginatedResponse | ApiResponse<VisualizationsGroupedResponse>> {
    const endpoint =
      training_uuid && training_uuid.trim() !== ''
        ? `/visualizations/training/${training_uuid}`
        : `/visualizations/training`;

    // Convert includeUrls boolean to string for query parameter
    const queryParams: Record<string, unknown> = params ? { ...params } : {};
    if (queryParams.includeUrls !== undefined) {
      queryParams.includeUrls = String(queryParams.includeUrls);
    }

    return visionApi.get<VisualizationsPaginatedResponse | ApiResponse<VisualizationsGroupedResponse>>(endpoint, {
      params: queryParams
    });
  },

  /** Per visible training, visualization counts and epochs by type — no images. */
  async getVisualizationSummary(): Promise<VisualizationSummary[]> {
    return unwrap(await visionApi.get<ApiResponse<{ trainings: VisualizationSummary[] }>>('/visualizations/summary'))
      .trainings;
  },

  // Get visualization by UUID
  async getVisualizationByUuid(visualization_uuid: string): Promise<ApiResponse<Visualization>> {
    return visionApi.get<ApiResponse<Visualization>>(`/visualizations/${visualization_uuid}`);
  },

  // Delete visualization
  async deleteVisualization(visualization_uuid: string): Promise<ApiResponse<void>> {
    return visionApi.delete<ApiResponse<void>>(`/visualizations/${visualization_uuid}`);
  },

  // Get all visualization types
  async getVisualizationTypes(params?: {
    training_uuid?: string;
    epoch_uuid?: string;
  }): Promise<ApiResponse<{ types: string[] }>> {
    return visionApi.get<ApiResponse<{ types: string[] }>>('/visualizations/types', { params });
  }
};
