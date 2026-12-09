import { handler, callerOf } from '@visin/backend-core';
import * as groups from '../clients/groupServiceClient';
import * as datasets from '../clients/datasetServiceClient';

// The groups I belong to (id, name, my role) — lets the wizard pick a group
// without label-front ever talking to group-service directly.
export const myGroups = handler({}, ({ req }) => groups.getMyGroups(callerOf(req).id));

// Datasets I can build a job on (those I manage), with their image groups — the
// wizard's dataset picker. dataset-service decides for this user.
export const myDatasets = handler({}, ({ req }) => datasets.listDatasetsFor(callerOf(req).id, 'manage'));
