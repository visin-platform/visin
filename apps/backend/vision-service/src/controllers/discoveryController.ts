import { handler } from '@visin/backend-core';
import { describeDeployment } from '../services/discoveryService';

// Where the rest of this deployment is, and what the caller's credential is
export const getDiscovery = handler({}, ({ req }) => describeDeployment({ user: req.user, apiKey: req.apiKey }));
