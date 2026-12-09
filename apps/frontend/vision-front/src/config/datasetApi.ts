import { createApiClient } from '@visin/frontend-core';
import { getGlobalConfig } from './ConfigProvider';

/**
 * dataset-service, which owns datasets: their zips, imports and images.
 *
 * No address is assumed: an unset `DATASET_PUBLIC_URL` fails the request with a
 * message naming the setting, rather than quietly calling some other host.
 */
function getDatasetApiUrl(): string {
  let url: string | undefined;
  try {
    url = getGlobalConfig().DATASET_PUBLIC_URL;
  } catch {
    // Config not loaded yet (initialization or HMR).
  }
  url = url || import.meta.env.VITE_DATASET_PUBLIC_URL;
  if (!url) {
    throw new Error('DATASET_PUBLIC_URL is not configured');
  }
  return url.replace(/\/$/, '');
}

export const datasetApi = createApiClient({
  baseUrl: () => `${getDatasetApiUrl()}/api/datasets`
});

/** Where this deployment's dataset service answers, or `undefined` when none is configured; for showing, never for calling. */
export const datasetApiOrigin = (): string | undefined => {
  try {
    return getDatasetApiUrl();
  } catch {
    return undefined;
  }
};
