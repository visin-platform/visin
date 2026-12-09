import { BadGatewayError, fetchWithTimeout, requireEnv, TRANSFER_FETCH_TIMEOUT_MS } from '@visin/backend-core';

/**
 * Delete every labeling job of a dataset that is being deleted, with its labels and masks. Succeeds only once none is
 * left, so a caller that fails here keeps the dataset's files and asks again.
 */
export async function deleteDatasetJobs(datasetId: string): Promise<void> {
  const base = requireEnv('LABEL_SERVICE_URL').replace(/\/$/, '');
  const response = await fetchWithTimeout(`${base}/internal/datasets/${encodeURIComponent(datasetId)}/jobs`, {
    method: 'DELETE',
    headers: { 'X-Internal-Token': requireEnv('INTERNAL_SERVICE_TOKEN') },
    // Each job removes its mask files, so many jobs take longer than an ordinary call.
    timeoutMs: TRANSFER_FETCH_TIMEOUT_MS,
    serviceName: 'label-service'
  });
  if (!response.ok)
    throw new BadGatewayError(`label-service could not delete the jobs of ${datasetId} (${response.status})`);
}
