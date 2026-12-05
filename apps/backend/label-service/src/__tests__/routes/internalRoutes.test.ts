import { vi } from 'vitest';
vi.mock('../../services/jobService', () => ({ deleteJobsOfDataset: vi.fn() }));

import express from 'express';
import type { AddressInfo } from 'node:net';
import { ConflictError, errorHandler } from '@visin/backend-core';
import internalRoutes from '../../routes/internalRoutes';
import { deleteJobsOfDataset } from '../../services/jobService';

const app = express();
app.use('/internal', internalRoutes);
app.use(errorHandler);

const remove = async (token?: string) => {
  const server = app.listen(0);
  try {
    const { port } = server.address() as AddressInfo;
    return await fetch(`http://127.0.0.1:${port}/internal/datasets/d1/jobs`, {
      method: 'DELETE',
      headers: token ? { 'X-Internal-Token': token } : {}
    });
  } finally {
    server.close();
  }
};

beforeEach(() => {
  process.env.INTERNAL_SERVICE_TOKEN = 'internal';
  vi.mocked(deleteJobsOfDataset).mockReset().mockResolvedValue({ deleted: 2 });
});

it('refuses a caller without the internal token', async () => {
  expect((await remove()).status).toBe(401);
  expect((await remove('wrong')).status).toBeGreaterThanOrEqual(401);
  expect(deleteJobsOfDataset).not.toHaveBeenCalled();
});

it('deletes the dataset’s jobs for another service', async () => {
  const response = await remove('internal');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ success: true, data: { deleted: 2 } });
  expect(deleteJobsOfDataset).toHaveBeenCalledWith('d1');
});

it('says so when a job is left', async () => {
  vi.mocked(deleteJobsOfDataset).mockRejectedValue(new ConflictError('still being removed'));
  expect((await remove('internal')).status).toBe(409);
});
