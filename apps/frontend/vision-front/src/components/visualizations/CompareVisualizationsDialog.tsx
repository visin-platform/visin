import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  IconButton,
  Grid,
  Paper,
  Box,
  Chip,
  Button
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { Visualization } from '../../types';
import type { OutputClass } from '../../utils/outputPixels';
import OutputImage from './OutputImage';

interface CompareVisualizationsDialogProps {
  open: boolean;
  onClose: () => void;
  selectedForCompare: Visualization[];
  /** the classes a mask's indices stand for */
  classes?: OutputClass[];
}

const CompareVisualizationsDialog: React.FC<CompareVisualizationsDialogProps> = ({
  open,
  onClose,
  selectedForCompare,
  classes
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 2, height: '90vh' } } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" component="span">
          Compare Visualizations
        </Typography>
        <IconButton onClick={onClose} aria-label="Close dialog">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ height: '100%' }}>
          {selectedForCompare.map((viz) => (
            <Grid
              size={{
                xs: 12,
                md: selectedForCompare.length === 2 ? 6 : 6,
                lg: selectedForCompare.length === 2 ? 6 : 3
              }}
              key={viz.visualization_uuid}
            >
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: 'background.default'
                }}
              >
                <Box
                  sx={{
                    mb: 2
                  }}
                >
                  <Chip
                    label={viz.type}
                    size="small"
                    color="primary"
                    sx={{ mr: 1, textTransform: 'uppercase', fontWeight: 600, fontSize: '0.7rem' }}
                  />
                  <Chip
                    label={`Epoch ${viz.epoch}`}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                  />
                </Box>

                <Box
                  sx={{
                    flexGrow: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'background.default',
                    borderRadius: 1,
                    overflow: 'hidden',
                    mb: 2
                  }}
                >
                  <OutputImage
                    visualization={viz}
                    classes={classes}
                    sx={{
                      maxWidth: '100%',
                      maxHeight: '60vh',
                      objectFit: 'contain'
                    }}
                  />
                </Box>

                <Typography
                  variant="caption"
                  align="center"
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    fontFamily: 'monospace'
                  }}
                >
                  {viz.filename}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default CompareVisualizationsDialog;
