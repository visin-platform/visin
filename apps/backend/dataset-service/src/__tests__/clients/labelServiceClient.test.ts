import { vi } from 'vitest';
vi.mock('@visin/backend-core', async () => ({
  ...(await vi.importActual<typeof import('@visin/backend-core')>('@visin/backend-core')),
  fetchWithTimeout: vi.fn()
}));

import { fetchWithTimeout } from '@visin/backend-core';
import { deleteDatasetJobs } from '../../clients/labelServiceClient';

beforeEach(() => {
  vi.mocked(fetchWithTimeout).mockReset();
  process.env.LABEL_SERVICE_URL = 'http://label.example.test/';
  process.env.INTERNAL_SERVICE_TOKEN = 'internal';
});

it('asks label-service to delete the dataset’s jobs, with the internal token', async () => {
  vi.mocked(fetchWithTimeout).mockResolvedValue(new Response('{}', { status: 200 }));
  await deleteDatasetJobs('d1');
  expect(fetchWithTimeout).toHaveBeenCalledWith(
    'http://label.example.test/internal/datasets/d1/jobs',
    expect.objectContaining({ method: 'DELETE', headers: { 'X-Internal-Token': 'internal' } })
  );
});

it('fails when a job is left, so the dataset keeps its files', async () => {
  vi.mocked(fetchWithTimeout).mockResolvedValue(new Response('{}', { status: 409 }));
  await expect(deleteDatasetJobs('d1')).rejects.toThrow('could not delete the jobs');
});
