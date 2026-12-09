import { createApiClient, ApiError } from '@visin/frontend-core';
import { getGlobalConfig } from './ConfigProvider';

function getVisionApiUrl(): string {
  try {
    const config = getGlobalConfig();
    return config.VISION_PUBLIC_URL || 'http://localhost:4010';
  } catch {
    // Fallback during initialization or HMR
    return import.meta.env.VITE_VISION_PUBLIC_URL || 'http://localhost:4010';
  }
}

/** Where this deployment's vision API answers: the `VISIN_URL` a training script is given. */
export const visionApiOrigin = (): string => getVisionApiUrl();

const client = createApiClient({
  baseUrl: () => `${getVisionApiUrl()}/api`
});

function buildQueryString(params?: Record<string, unknown>): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

/**
 * The shared client, plus what only this app needs: query parameters and file bodies. Each call answers with the
 * response body, so a service names its shape (`get<ApiResponse<T>>`) and takes the payload out with `unwrap`.
 */
export const visionApi = {
  get<T = unknown>(endpoint: string, options?: { params?: Record<string, unknown> }): Promise<T> {
    return client.get<T>(endpoint + buildQueryString(options?.params));
  },

  post<T = unknown>(endpoint: string, body?: unknown): Promise<T> {
    return client.post<T>(endpoint, body);
  },

  put<T = unknown>(endpoint: string, body?: unknown): Promise<T> {
    return client.put<T>(endpoint, body);
  },

  /**
   * A file the API answers with, fetched with the shared cookie. Throws the server's message on
   * a refusal, which for these endpoints is JSON, not the file.
   */
  async download(endpoint: string): Promise<{ blob: Blob; filename: string | null }> {
    const response = await fetch(`${getVisionApiUrl()}/api${endpoint}`, { credentials: 'include' });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new ApiError(response.status, body?.message || `Download failed (${response.status})`, body);
    }
    const disposition = response.headers.get('content-disposition') ?? '';
    return { blob: await response.blob(), filename: /filename="([^"]+)"/.exec(disposition)?.[1] ?? null };
  },

  /** A file as the request body, for an endpoint that takes the bytes themselves rather than JSON. */
  putFile<T = unknown>(endpoint: string, file: Blob, contentType: string): Promise<T> {
    return client.request<T>(endpoint, { method: 'PUT', body: file, headers: { 'Content-Type': contentType } });
  },

  patch<T = unknown>(endpoint: string, body?: unknown): Promise<T> {
    return client.patch<T>(endpoint, body);
  },

  delete<T = unknown>(endpoint: string): Promise<T> {
    return client.delete<T>(endpoint);
  }
};

export default visionApi;
