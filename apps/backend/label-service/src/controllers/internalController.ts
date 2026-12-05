import type { Request, Response } from 'express';
import { deleteJobsOfDataset } from '../services/jobService';

export const deleteDatasetJobs = async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: await deleteJobsOfDataset(String(req.params.datasetId)) });
};
