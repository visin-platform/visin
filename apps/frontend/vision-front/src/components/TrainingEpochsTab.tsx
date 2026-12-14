import React, { useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Alert,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button,
  Tooltip,
  useTheme
} from '@mui/material';
import { Delete as DeleteIcon, CloudUpload as CloudUploadIcon, Add as AddIcon } from '@mui/icons-material';
import { livePalette, tint, TableRegion } from '@visin/frontend-core';
import { Epoch } from '../types';
import DeleteConfirmationDialog from './training/DeleteConfirmationDialog';
import UploadResultsDialog from './training/UploadResultsDialog';
import MetricName from './common/MetricName';
import { useTaxonomy } from '../taxonomy/useTaxonomy';
import type { Training } from '../types/training';
import { describeEmpty } from '../utils/trainingStatus';
import { isInferenceRun } from '../utils/inferenceRun';
import InferenceProgressTable from './training/InferenceProgressTable';
import ConceptLine from './common/ConceptLine';

interface TrainingEpochsTabProps {
  epochs: Epoch[];
  uploading: boolean;
  uploadError: string | null;
  uploadSuccess: string | null;
  deleteOpen: boolean;
  deleteTarget: Epoch | null;
  uploadResultsOpen: boolean;
  uploadResults: {
    successful: Array<{ name: string; operation: string }>;
    failed: Array<{ name: string; error: string }>;
  };
  onFileUpload: (files: FileList) => Promise<void>;
  onDeleteClick: (epoch: Epoch) => void;
  onConfirmDelete: () => Promise<void>;
  onSetDeleteOpen: (open: boolean) => void;
  onSetUploadResultsOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  /** the run these belong to, so an empty tab can say why */
  run?: Pick<Training, 'status' | 'lastSeenAt' | 'kind'>;
}

const TrainingEpochsTab: React.FC<TrainingEpochsTabProps> = ({
  epochs,
  uploading,
  uploadError,
  uploadSuccess,
  deleteOpen,
  deleteTarget,
  uploadResultsOpen,
  uploadResults,
  onFileUpload,
  onDeleteClick,
  onConfirmDelete,
  onSetDeleteOpen,
  onSetUploadResultsOpen,
  isAuthenticated,
  run
}) => {
  // An inference run's points are numbered by frames done; calling them epochs would misread them.
  const inference = isInferenceRun(run);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();
  const taxonomy = useTaxonomy();
  const empty = describeEmpty('epochs', run);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    await onFileUpload(files);
  };

  // An inference run's points are frames with the values it reported; they come from the pipeline, a page at a time.
  if (inference) {
    return (
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
          Progress points
        </Typography>
        <InferenceProgressTable epochs={epochs} />
      </Box>
    );
  }

  const formatNumber = (value: number | undefined, decimals: number = 4): string => {
    if (typeof value === 'number' && !isNaN(value)) {
      return value.toFixed(decimals);
    }
    return '-';
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 'bold'
          }}
        >
          {inference ? 'Progress points' : 'Epochs Management'}
        </Typography>
        <Box>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            multiple
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
          {isAuthenticated && (
            <Button variant="contained" startIcon={<CloudUploadIcon />} onClick={handleFileClick} disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload Epochs'}
            </Button>
          )}
        </Box>
      </Box>
      {/* Status Alerts */}
      {uploadError && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => onSetUploadResultsOpen(true)}>
              View Details
            </Button>
          }
        >
          {uploadError}
        </Alert>
      )}
      {uploadSuccess && (
        <Alert
          severity="success"
          sx={{ mb: 3, borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => onSetUploadResultsOpen(true)}>
              View Details
            </Button>
          }
        >
          {uploadSuccess}
        </Alert>
      )}
      {/* Epochs Table */}
      <Paper
        elevation={0}
        variant="outlined"
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: 'background.paper'
        }}
      >
        {epochs.length === 0 ? (
          <Box
            sx={{
              p: 6,
              textAlign: 'center'
            }}
          >
            <Typography
              variant="h6"
              gutterBottom
              sx={{
                color: 'text.secondary'
              }}
            >
              {empty.title}
            </Typography>
            <ConceptLine concept="epochs" />
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mb: 3
              }}
            >
              {empty.body}
              {isAuthenticated && ' Or upload epoch JSON files yourself.'}
            </Typography>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={handleFileClick}>
              Upload First Epoch
            </Button>
          </Box>
        ) : (
          <TableRegion label="Training epochs">
            <Table aria-label={inference ? 'Inference progress by frame' : 'Metrics by epoch'} sx={{ minWidth: 650 }}>
              <TableHead sx={{ bgcolor: tint(livePalette(theme).primary.main, 0.04) }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>{inference ? 'Frames done' : 'Epoch'}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    <MetricName label="Train Loss" description={taxonomy.metric('train_loss').description} />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    <MetricName label="Val Loss" description={taxonomy.metric('val_loss').description} />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    <MetricName label="Train mIoU" description={taxonomy.metric('miou').description} />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    <MetricName label="Val mIoU" description={taxonomy.metric('miou').description} />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Learning Rate
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Time (s)
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {epochs.map((epoch) => (
                  <TableRow key={epoch._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row" sx={{ fontWeight: 500 }}>
                      {epoch.epoch}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'monospace' }}>
                      {formatNumber(epoch.results?.train?.loss)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'monospace' }}>
                      {formatNumber(epoch.results?.val?.loss)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'monospace', color: 'primary.main', fontWeight: 500 }}>
                      {formatNumber(epoch.results?.train?.mean_iou)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'monospace', color: 'success.main', fontWeight: 500 }}>
                      {formatNumber(epoch.results?.val?.mean_iou)}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'monospace' }}>
                      {epoch.learning_rate?.toExponential(2) || '-'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'monospace' }}>
                      {epoch.epoch_time?.toFixed(2) || '-'}
                    </TableCell>
                    <TableCell align="center">
                      {isAuthenticated && (
                        <Tooltip title="Delete Epoch">
                          <IconButton
                            size="small"
                            onClick={() => onDeleteClick(epoch)}
                            sx={{
                              color: 'text.secondary',
                              '&:hover': { color: 'error.main', bgcolor: tint(livePalette(theme).error.main, 0.1) }
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Paper>
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={() => onSetDeleteOpen(false)}
        onConfirm={onConfirmDelete}
        title="Delete Epoch"
        message={`Are you sure you want to delete Epoch ${deleteTarget?.epoch}? This action cannot be undone.`}
        isDeleting={uploading}
      />
      {/* Upload Results Modal */}
      <UploadResultsDialog
        open={uploadResultsOpen}
        onClose={() => onSetUploadResultsOpen(false)}
        results={uploadResults}
      />
    </Box>
  );
};

export default TrainingEpochsTab;
