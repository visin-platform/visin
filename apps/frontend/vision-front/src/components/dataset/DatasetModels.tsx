import React from 'react';
import { Box } from '@mui/material';
import ModelRegistry from '../models/ModelRegistry';
import { useDatasetHasModels } from '../../queries/useDatasets';

interface DatasetModelsProps {
  datasetId: string;
}

/**
 * The models of the runs trained on a dataset, so the page that holds the data also says what came out of it and
 * where to download it. Nothing is drawn for a dataset no run has produced a model from: it asks for one row first.
 */
const DatasetModels: React.FC<DatasetModelsProps> = ({ datasetId }) => {
  const { data } = useDatasetHasModels(datasetId);
  if (!data || data.pagination.total === 0) return null;
  return (
    <Box sx={{ mt: 3 }}>
      <ModelRegistry datasetId={datasetId} title="Models trained on this dataset" />
    </Box>
  );
};

export default DatasetModels;
