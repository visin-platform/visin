import { useWriteCapabilities } from '../../queries/useWriteCapabilities';
import React, { useState } from 'react';
import { useCompactLayout, livePalette, QueryState, TableRegion } from '@visin/frontend-core';
import { MobileListRow } from '../common/MobileList';
import {
  Box,
  Button,
  Table,
  Link,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  useTheme
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Comparison, Training } from '../../types';
import TrainingSelector from '../../components/comparison/TrainingSelector';
import { formatDateTime } from '../../utils';
import {
  useComparableTrainings,
  useDeleteProjectComparison,
  useProjectComparisons,
  useSaveComparison
} from '../../queries/useComparisons';
import { CONCEPTS } from '../../utils/concepts';

interface ProjectComparisonsTabProps {
  projectId: string;
}

type ComparisonType = 'trainings';

const ProjectComparisonsTab: React.FC<ProjectComparisonsTabProps> = ({ projectId }) => {
  const navigate = useNavigate();
  const compact = useCompactLayout();
  const theme = useTheme();
  const canWrite = useWriteCapabilities('project', [projectId]);
  const isAuthenticated = canWrite(projectId);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<ComparisonType>('trainings');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [comparisonTitle, setComparisonTitle] = useState('');
  const [comparisonDescription, setComparisonDescription] = useState('');

  // Edit state
  const [editingComparison, setEditingComparison] = useState<Comparison | null>(null);

  // Delete state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [comparisonToDelete, setComparisonToDelete] = useState<Comparison | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch comparisons for this project
  const comparisonsQuery = useProjectComparisons(projectId);
  const comparisonsResponse = comparisonsQuery.data;

  // Fetch trainings for the project
  const {
    data: trainingsResponse,
    isLoading: isTrainingsLoading,
    error: trainingsError
  } = useComparableTrainings(projectId, modalOpen);

  // Create/update comparison mutation
  const saveComparisonMutation = useSaveComparison(projectId, () => handleCloseModal());

  // Delete comparison mutation
  const deleteComparisonMutation = useDeleteProjectComparison(projectId, {
    onSuccess: () => {
      setDeleteDialogOpen(false);
      setComparisonToDelete(null);
      setIsDeleting(false);
    },
    onError: () => setIsDeleting(false)
  });

  const handleOpenModal = (comparison?: Comparison) => {
    if (comparison) {
      // Editing mode
      setEditingComparison(comparison);
      setComparisonTitle(comparison.name);
      setComparisonDescription(comparison.description || '');
      setSelectedType(comparison.type as ComparisonType);
      setSelectedItems(comparison.itemIds);
    } else {
      // Creating mode
      setEditingComparison(null);
      setComparisonTitle('');
      setComparisonDescription('');
      setSelectedType('trainings');
      setSelectedItems([]);
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingComparison(null);
    setSelectedType('trainings');
    setSelectedItems([]);
    setComparisonTitle('');
    setComparisonDescription('');
  };

  const handleItemToggle = (itemId: string) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : prev.length < 20 ? [...prev, itemId] : prev
    );
  };

  const handleSaveComparison = () => {
    if (!comparisonTitle.trim() || selectedItems.length === 0) return;

    saveComparisonMutation.mutate({
      id: editingComparison?._id,
      name: comparisonTitle.trim(),
      description: comparisonDescription.trim() || undefined,
      type: selectedType,
      itemIds: selectedItems,
      projectId: editingComparison ? undefined : projectId // Only set projectId for new comparisons
    });
  };

  const handleEditComparison = (comparison: Comparison) => {
    if (!isAuthenticated) return;
    handleOpenModal(comparison);
  };

  const handleDeleteComparison = (comparison: Comparison) => {
    setComparisonToDelete(comparison);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (comparisonToDelete) {
      setIsDeleting(true);
      deleteComparisonMutation.mutate(comparisonToDelete._id);
    }
  };

  const handleNewComparison = () => {
    if (!isAuthenticated) return;
    handleOpenModal();
  };

  const handleComparisonClick = (comparison: Comparison) => {
    // Navigate to comparison detail page using comparison UUID
    navigate(`/comparisons/${comparison.uuid}`);
  };

  const getItemsForType = (): Training[] => {
    return trainingsResponse?.data?.trainings || [];
  };

  const isLoadingItems = isTrainingsLoading;

  const comparisons: Comparison[] = comparisonsResponse?.data?.comparisons || [];

  return (
    <Box sx={{ px: { xs: 0, sm: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Comparisons
        </Typography>
        {isAuthenticated && (
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleNewComparison}>
            New Comparison
          </Button>
        )}
      </Box>

      <QueryState
        query={comparisonsQuery}
        loading={
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        }
        errorText="Comparisons could not be loaded."
        isEmpty={(response) => (response.data?.comparisons ?? []).length === 0}
        empty={<Alert severity="info">No comparisons yet. {CONCEPTS.comparisons}</Alert>}
      >
        {() =>
          compact ? (
            <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              {comparisons.map((comparison) => (
                <MobileListRow
                  key={comparison._id}
                  onClick={() => handleComparisonClick(comparison)}
                  title={comparison.name}
                  meta={`${comparison.itemIds.length} items`}
                  footer={formatDateTime(comparison.createdAt)}
                  actionsLabel={`Actions for ${comparison.name}`}
                  actions={
                    isAuthenticated
                      ? [
                          {
                            label: 'Edit',
                            icon: <EditIcon fontSize="small" />,
                            onClick: () => handleEditComparison(comparison)
                          },
                          {
                            label: 'Delete',
                            icon: <DeleteIcon fontSize="small" />,
                            onClick: () => handleDeleteComparison(comparison),
                            danger: true
                          }
                        ]
                      : []
                  }
                />
              ))}
            </Paper>
          ) : (
            <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <TableRegion label="Comparison list">
                <Table aria-label="Comparisons">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Items</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600 }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {comparisons.map((comparison) => (
                      <TableRow
                        key={comparison._id}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => handleComparisonClick(comparison)}
                      >
                        <TableCell>
                          <Link
                            component={RouterLink}
                            to={`/comparisons/${comparison.uuid}`}
                            onClick={(event) => event.stopPropagation()}
                          >
                            {comparison.name}
                          </Link>
                        </TableCell>
                        <TableCell>{comparison.itemIds.length} items</TableCell>
                        <TableCell>{formatDateTime(comparison.createdAt)}</TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                            {isAuthenticated && (
                              <>
                                <Tooltip title="Edit comparison">
                                  <IconButton
                                    size="small"
                                    aria-label={`Edit ${comparison.name}`}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleEditComparison(comparison);
                                    }}
                                    sx={{
                                      color: livePalette(theme).text.secondary,
                                      '&:hover': { color: livePalette(theme).primary.main }
                                    }}
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete comparison">
                                  <IconButton
                                    size="small"
                                    aria-label={`Delete ${comparison.name}`}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleDeleteComparison(comparison);
                                    }}
                                    sx={{
                                      color: livePalette(theme).text.secondary,
                                      '&:hover': { color: livePalette(theme).error.main }
                                    }}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
            </Paper>
          )
        }
      </QueryState>

      {/* Create/Edit Comparison Modal */}
      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="md" fullWidth>
        <DialogTitle>{editingComparison ? 'Edit Comparison' : 'Create New Comparison'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Comparison Title"
              value={comparisonTitle}
              onChange={(e) => setComparisonTitle(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Description (optional)"
              value={comparisonDescription}
              onChange={(e) => setComparisonDescription(e.target.value)}
              multiline
              rows={2}
              sx={{ mb: 3 }}
            />

            <Typography variant="h6" sx={{ mb: 2 }}>
              Select Trainings
            </Typography>

            <TrainingSelector
              trainings={getItemsForType()}
              selectedTrainingIds={selectedItems}
              onTrainingToggle={handleItemToggle}
              maxSelections={20}
              isLoading={isLoadingItems}
              error={trainingsError}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal}>Cancel</Button>
          <Button
            onClick={handleSaveComparison}
            variant="contained"
            disabled={!comparisonTitle.trim() || selectedItems.length === 0 || saveComparisonMutation.isPending}
          >
            {saveComparisonMutation.isPending ? <CircularProgress size={20} /> : editingComparison ? 'Update' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Comparison Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Comparison</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{comparisonToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectComparisonsTab;
