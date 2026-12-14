import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Box,
  Typography,
  Button,
  useTheme
} from '@mui/material';
import { CloudUpload as CloudUploadIcon, Upload as UploadIcon } from '@mui/icons-material';
import { livePalette, tint } from '@visin/frontend-core';
import { Epoch } from '../../types';

interface UploadVisualizationDialogProps {
  open: boolean;
  onClose: () => void;
  epochs: Epoch[];
  onUpload: (epoch: string, file: File, type: string) => Promise<boolean>;
  uploading: boolean;
}

const UploadVisualizationDialog: React.FC<UploadVisualizationDialogProps> = ({
  open,
  onClose,
  epochs,
  onUpload,
  uploading
}) => {
  const theme = useTheme();
  const [selectedEpoch, setSelectedEpoch] = useState<string>('');
  const [uploadType, setUploadType] = useState<string>('segment');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadClick = async () => {
    if (selectedFile && selectedEpoch && uploadType) {
      const success = await onUpload(selectedEpoch, selectedFile, uploadType);
      if (success) {
        onClose();
        setSelectedFile(null);
        setSelectedEpoch('');
        setUploadType('segment');
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 2 } } }}>
      <DialogTitle>Upload Visualization</DialogTitle>
      <DialogContent>
        <Stack
          spacing={3}
          sx={{
            mt: 1
          }}
        >
          <FormControl fullWidth>
            <InputLabel id="upload-epoch-label">Epoch</InputLabel>
            <Select
              labelId="upload-epoch-label"
              value={selectedEpoch}
              onChange={(e) => setSelectedEpoch(e.target.value)}
              label="Epoch"
            >
              {epochs.map((epoch) => (
                <MenuItem key={epoch.epoch_uuid} value={epoch.epoch_uuid}>
                  Epoch {epoch.epoch}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Visualization Type"
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value)}
            placeholder="e.g., segment, overlay, correct_only"
            helperText="Categorize this visualization (e.g., segment, overlay)"
          />

          <Box
            sx={{
              border: `2px dashed ${livePalette(theme).divider}`,
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              bgcolor: 'background.default',
              cursor: 'pointer',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: tint(livePalette(theme).primary.main, 0.02)
              }
            }}
            component="label"
          >
            <input
              type="file"
              hidden
              accept=".png,.jpg,.jpeg,.gif,.webp,image/png,image/jpeg,image/gif,image/webp"
              onChange={handleFileSelect}
            />
            <CloudUploadIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
            <Typography
              variant="body1"
              gutterBottom
              sx={{
                fontWeight: 500
              }}
            >
              {selectedFile ? selectedFile.name : 'Click to Select Image'}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary'
              }}
            >
              Supports PNG, JPG, JPEG
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          onClick={handleUploadClick}
          variant="contained"
          disabled={!selectedFile || !selectedEpoch || !uploadType || uploading}
          startIcon={<UploadIcon />}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UploadVisualizationDialog;
