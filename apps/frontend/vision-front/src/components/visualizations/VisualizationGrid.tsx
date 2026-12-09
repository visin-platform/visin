import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Tooltip,
  IconButton,
  Divider,
  useTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { CompareArrows as CompareIcon, Delete as DeleteIcon, ZoomIn as ZoomInIcon } from '@mui/icons-material';
import { surface } from '@visin/frontend-core';
import { Visualization } from '../../types';
import { formatDateTime } from '../../utils';
import type { OutputClass } from '../../utils/outputPixels';
import OutputImage from './OutputImage';

interface VisualizationGridProps {
  visualizations: Visualization[];
  selectedForCompare: Visualization[];
  handleCompareToggle: (viz: Visualization) => void;
  handleImageClick: (viz: Visualization) => void;
  handleDelete: (uuid: string) => void;
  isAuthenticated: boolean;
  /** the classes a mask's indices stand for */
  classes?: OutputClass[];
  /** what a point is called on each image's label: an epoch, or the frames done */
  pointLabel?: string;
}

const VisualizationGrid: React.FC<VisualizationGridProps> = ({
  visualizations,
  selectedForCompare,
  handleCompareToggle,
  handleImageClick,
  handleDelete,
  isAuthenticated,
  classes,
  pointLabel = 'Epoch'
}) => {
  const theme = useTheme();
  const [visualizationToDelete, setVisualizationToDelete] = useState<string | null>(null);

  // Group visualizations by type and epoch
  const groupedVisualizations = visualizations.reduce(
    (acc, viz) => {
      const key = `${viz.type}-${viz.epoch}`;
      if (!acc[key]) {
        acc[key] = { type: viz.type, epoch: viz.epoch, items: [] };
      }
      acc[key].items.push(viz);
      return acc;
    },
    {} as Record<string, { type: string; epoch?: number; items: Visualization[] }>
  );

  // Where every epoch of a type holds a single image (a frame per point, say), a heading per image would stack them
  // one to a row: such a type is laid out as one grid, each image carrying its own point.
  const singles = new Set(
    Object.values(groupedVisualizations)
      .map((group) => group.type)
      .filter((type) =>
        Object.values(groupedVisualizations).every((group) => group.type !== type || group.items.length === 1)
      )
  );
  const groups = [
    ...Object.values(groupedVisualizations).filter((group) => !singles.has(group.type)),
    ...[...singles].map((type) => ({
      type,
      epoch: undefined as number | undefined,
      perImage: true,
      items: Object.values(groupedVisualizations)
        .filter((group) => group.type === type)
        .flatMap((group) => group.items)
    }))
  ] as { type: string; epoch?: number; perImage?: boolean; items: Visualization[] }[];

  const onDeleteClick = (uuid: string) => {
    setVisualizationToDelete(uuid);
  };

  const handleConfirmDelete = () => {
    if (!visualizationToDelete) return;
    handleDelete(visualizationToDelete);
    setVisualizationToDelete(null);
  };

  return (
    <Box>
      {groups.map((group, groupIdx) => (
        <Box
          key={groupIdx}
          sx={{
            mb: 4
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              mb: 2
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mr: 2
              }}
            >
              {group.type}
            </Typography>
            {group.epoch !== undefined && (
              <Chip label={`${pointLabel} ${group.epoch}`} size="small" color="primary" variant="outlined" />
            )}
          </Box>

          <Grid container spacing={2}>
            {group.items.map((viz) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={viz.visualization_uuid}>
                <Card
                  variant="outlined"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    transition: 'all 0.2s',
                    borderColor: selectedForCompare.find((v) => v.visualization_uuid === viz.visualization_uuid)
                      ? 'primary.main'
                      : 'divider',
                    borderWidth: selectedForCompare.find((v) => v.visualization_uuid === viz.visualization_uuid)
                      ? 2
                      : 1,
                    '&:hover': {
                      borderColor: 'primary.main',
                      transform: 'translateY(-2px)',
                      boxShadow: theme.shadows[2]
                    }
                  }}
                >
                  <Box sx={{ position: 'relative', pt: '75%', bgcolor: 'background.default', overflow: 'hidden' }}>
                    <OutputImage
                      visualization={viz}
                      classes={classes}
                      maxWidth={480}
                      onClick={() => handleImageClick(viz)}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        cursor: 'pointer',
                        p: 1
                      }}
                    />
                    <Box
                      className="hover-actions"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        opacity: 0,
                        transition: 'opacity 0.2s',
                        bgcolor: surface.scrim,
                        borderRadius: 1,
                        '.MuiCard-root:hover &': { opacity: 1 }
                      }}
                    >
                      <Tooltip title="View Full Size">
                        <IconButton size="small" onClick={() => handleImageClick(viz)}>
                          <ZoomInIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  <CardContent sx={{ p: 1.5, flexGrow: 1 }}>
                    <Typography
                      variant="body2"
                      noWrap
                      title={viz.filename}
                      sx={{
                        fontWeight: 500
                      }}
                    >
                      {viz.filename}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        display: 'block'
                      }}
                    >
                      {group.perImage && viz.epoch !== undefined
                        ? `${pointLabel} ${viz.epoch.toLocaleString()} · `
                        : ''}
                      {formatDateTime(viz.uploadedAt)}
                    </Typography>
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ p: 1, justifyContent: 'space-between' }}>
                    <Button
                      size="small"
                      startIcon={<CompareIcon />}
                      onClick={() => handleCompareToggle(viz)}
                      disabled={
                        selectedForCompare.length >= 4 &&
                        !selectedForCompare.find((v) => v.visualization_uuid === viz.visualization_uuid)
                      }
                      color={
                        selectedForCompare.find((v) => v.visualization_uuid === viz.visualization_uuid)
                          ? 'primary'
                          : 'inherit'
                      }
                    >
                      {selectedForCompare.find((v) => v.visualization_uuid === viz.visualization_uuid)
                        ? 'Selected'
                        : 'Compare'}
                    </Button>
                    {isAuthenticated && (
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => onDeleteClick(viz.visualization_uuid)}
                          sx={{
                            color: 'text.secondary',
                            '&:hover': { color: 'error.main' }
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
      <Dialog
        open={Boolean(visualizationToDelete)}
        onClose={() => setVisualizationToDelete(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete Visualization</DialogTitle>
        <DialogContent>
          <Typography variant="body2">Are you sure you want to delete this visualization?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVisualizationToDelete(null)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VisualizationGrid;
