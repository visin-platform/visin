import React from 'react';
import type { OwnerGroup } from '@visin/frontend-core';
import { deleteDatasetForever, listTrash, restoreDataset } from '../../services/datasetService';
import TrashList from '../TrashList';
import { queryKeys } from '../../queries/keys';

interface DatasetTrashProps {
  userId?: string;
  groups: OwnerGroup[];
}

/** Datasets in the trash that the user manages. */
const DatasetTrash: React.FC<DatasetTrashProps> = ({ userId, groups }) => (
  <TrashList
    noun="dataset"
    userId={userId}
    groups={groups}
    queryKey={queryKeys.datasets('trash')}
    load={listTrash}
    invalidateKey={['datasets']}
    restore={(dataset) => restoreDataset(dataset._id)}
    deleteForever={(dataset) => deleteDatasetForever(dataset._id)}
    deleteConsequence="its zip, every imported image, and its labeling jobs with the labels collected in them"
  />
);

export default DatasetTrash;
