import { handler, routeParam } from '@visin/backend-core';
import { deleteJobsOfDataset } from '../services/jobService';

export const deleteDatasetJobs = handler({}, ({ req }) => deleteJobsOfDataset(routeParam(req, 'datasetId')));
