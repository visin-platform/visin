import { unwrap } from '@visin/frontend-core';
import { visionApi } from '../config/visionApi';
import type { ApiResponse } from '../types';
import type { RegistryPage, RegistryQuery } from '../types/modelRegistry';
import type { ModelReference } from '../types/training';

export const modelService = {
  /** Link a demo Space to a model, or unlink it with null. */
  async setDemo(trainingId: string, modelId: string, space: string | null): Promise<ModelReference[]> {
    return unwrap(
      await visionApi.patch<ApiResponse<ModelReference[]>>(`/trainings/${trainingId}/models/${modelId}`, { space })
    );
  },

  /** The README Visin writes for a run's model, as Markdown. */
  async card(trainingId: string, params: { repo?: string; epoch?: number }): Promise<string> {
    return unwrap(
      await visionApi.get<ApiResponse<{ readme: string }>>(`/trainings/${trainingId}/model-card`, {
        params: { ...params }
      })
    ).readme;
  },

  /** Hub models linked to runs the caller can see, optionally ranked by a result. */
  async list(params: RegistryQuery): Promise<RegistryPage> {
    return unwrap(await visionApi.get<ApiResponse<RegistryPage>>('/models', { params: { ...params } }));
  }
};
