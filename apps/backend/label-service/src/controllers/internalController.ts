import { ok, routeParam } from '@visin/backend-core';
import type { Request, Response } from 'express';
import { deleteJobsOfDataset } from '../services/jobService';

export const deleteDatasetJobs = async (req: Request, res: Response): Promise<void> => {
  ok(res, await deleteJobsOfDataset(routeParam(req, 'datasetId')));
};
