import { visionApi } from '../config/visionApi';
import {
  Benchmark,
  CreateBenchmarkData,
  ApiResponse,
  BenchmarksPaginatedResponse
} from '../types';

// Benchmark statistics interface
export interface BenchmarkStats {
  totalBenchmarks: number;
  totalResults: number;
  avgParameters: number;
  avgFlops: number;
  avgFps: number;
  avgMemoryUsage: number;
}

export const benchmarkService = {
  // Get all benchmarks
  async getBenchmarks(params?: {
    page?: number;
    limit?: number;
    training_uuid?: string;
    projectId?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
  }): Promise<BenchmarksPaginatedResponse> {
    return visionApi.get<BenchmarksPaginatedResponse>('/benchmarks', { params });
  },

  // Get benchmark by ID
  async getBenchmarkById(id: string): Promise<ApiResponse<Benchmark>> {
    return visionApi.get<ApiResponse<Benchmark>>(`/benchmarks/${id}`);
  },

  // Get benchmark statistics
  async getBenchmarkStats(params?: {
    training_uuid?: string;
  }): Promise<ApiResponse<BenchmarkStats>> {
    return visionApi.get<ApiResponse<BenchmarkStats>>('/benchmarks/stats', { params });
  },

  // Create benchmark
  async createBenchmark(benchmarkData: CreateBenchmarkData): Promise<ApiResponse<Benchmark>> {
    return visionApi.post<ApiResponse<Benchmark>>('/benchmarks', benchmarkData);
  },

  // Upload benchmark from JSON file
  async uploadBenchmark(benchmarkData: CreateBenchmarkData): Promise<ApiResponse<Benchmark>> {
    return visionApi.post<ApiResponse<Benchmark>>('/benchmarks/upload', benchmarkData);
  },

  // Update benchmark
  async updateBenchmark(id: string, benchmarkData: Partial<CreateBenchmarkData>): Promise<ApiResponse<Benchmark>> {
    return visionApi.put<ApiResponse<Benchmark>>(`/benchmarks/${id}`, benchmarkData);
  },

  // Delete benchmark
  async deleteBenchmark(id: string): Promise<ApiResponse<void>> {
    return visionApi.delete<ApiResponse<void>>(`/benchmarks/${id}`);
  }
};