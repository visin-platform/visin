import { QueryState } from '@visin/frontend-core';
import React, { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Typography
} from '@mui/material';
import { ExpandMore, RestoreFromTrash } from '@mui/icons-material';
import { formatDateTime } from '../../utils/dateUtils';
import { useDeletedTrainings, useRestoreTraining } from '../../queries/useDeletedTrainings';

// Newest deletions first, so one page covers any mistake someone noticed in time.
const DELETED_TRAININGS_LIMIT = 50;

const DeletedTrainings: React.FC = () => {
  // Collapsed by default and only fetched once opened — deleted runs are a
  // recovery path, not something to load on every visit to the list.
  const [expanded, setExpanded] = useState(false);

  const { data, error } = useDeletedTrainings(DELETED_TRAININGS_LIMIT, expanded);

  const restore = useRestoreTraining();

  const trainings = data?.data.trainings ?? [];
  const total = data?.data.pagination.total ?? 0;
  // A failed list with nothing on screen is reported by QueryState; this covers a restore, or a refresh that failed.
  const failure = restore.error ?? (data ? error : null);

  return (
    <Accordion
      disableGutters
      variant="outlined"
      expanded={expanded}
      onChange={(_event, isExpanded) => setExpanded(isExpanded)}
      sx={{ borderRadius: 3, '&:before': { display: 'none' }, overflow: 'hidden' }}
    >
      <AccordionSummary expandIcon={<ExpandMore />}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Deleted runs
        </Typography>
      </AccordionSummary>
      <AccordionDetails>
        {expanded && (
          <>
            {failure && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                {failure.message}
              </Alert>
            )}
            <QueryState
              query={{ data, error }}
              loading={
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                  <CircularProgress size={24} />
                </Box>
              }
              errorText="Deleted runs could not be loaded."
              isEmpty={() => trainings.length === 0}
              empty={
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No deleted runs.
                </Typography>
              }
            >
              {() => (
                <>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Restoring brings a run back with the epochs and evaluations deleted along with it. Comparisons it
                    was removed from are not updated.
                  </Typography>
                  <List disablePadding>
                    {trainings.map((training) => (
                      <ListItem
                        key={training._id}
                        disableGutters
                        secondaryAction={
                          <Button
                            size="small"
                            startIcon={<RestoreFromTrash />}
                            disabled={restore.isPending}
                            onClick={() => restore.mutate(training._id)}
                            sx={{ borderRadius: 2 }}
                          >
                            Restore
                          </Button>
                        }
                      >
                        <ListItemText
                          primary={training.name}
                          secondary={training.deletedAt ? `Deleted ${formatDateTime(training.deletedAt)}` : undefined}
                        />
                      </ListItem>
                    ))}
                  </List>
                  {total > trainings.length && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Showing the {trainings.length} most recently deleted of {total}.
                    </Typography>
                  )}
                </>
              )}
            </QueryState>
          </>
        )}
      </AccordionDetails>
    </Accordion>
  );
};

export default DeletedTrainings;
