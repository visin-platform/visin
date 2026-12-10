import React, { useState, useMemo } from 'react';
import {
  Box,
  TextField,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  Chip,
  Typography,
  InputAdornment,
  Autocomplete,
  CircularProgress
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { Training } from '../../types';
import { QueryState } from '@visin/frontend-core';

interface TrainingSelectorProps {
  trainings: Training[];
  selectedTrainingIds: string[];
  onTrainingToggle: (trainingId: string) => void;
  maxSelections?: number;
  isLoading?: boolean;
  /** Why the runs could not be listed; shown instead of an empty list. */
  error?: unknown;
}

const TrainingSelector: React.FC<TrainingSelectorProps> = ({
  trainings,
  selectedTrainingIds,
  onTrainingToggle,
  maxSelections = 20,
  isLoading = false,
  error
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Get all unique tags from trainings
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    trainings.forEach((training) => {
      training.tags?.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [trainings]);

  // Filter trainings based on search and tags
  const filteredTrainings = useMemo(() => {
    return trainings.filter((training) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        training.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        training.description?.toLowerCase().includes(searchQuery.toLowerCase());

      // Tags filter
      const matchesTags = selectedTags.length === 0 || selectedTags.every((tag) => training.tags?.includes(tag));

      return matchesSearch && matchesTags;
    });
  }, [trainings, searchQuery, selectedTags]);

  const handleTagRemove = (tag: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tag));
  };

  return (
    <Box>
      {/* Search Input */}
      <TextField
        fullWidth
        placeholder="Search runs by name or description..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }
        }}
        sx={{ mb: 2 }}
      />
      {/* Tags Filter */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Filter by tags:
        </Typography>
        <Autocomplete
          multiple
          options={allTags}
          value={selectedTags}
          onChange={(_, newValue) => setSelectedTags(newValue)}
          renderInput={(params) => <TextField {...params} placeholder="Select tags to filter..." size="small" />}
          renderValue={(value, getItemProps) =>
            value.map((option, index) => {
              const { key, ...itemProps } = getItemProps({ index });
              return (
                <Chip key={key} {...itemProps} label={option} size="small" onDelete={() => handleTagRemove(option)} />
              );
            })
          }
          size="small"
          sx={{ mb: 1 }}
        />
        {selectedTags.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary'
              }}
            >
              Active filters:
            </Typography>
            {selectedTags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                onDelete={() => handleTagRemove(tag)}
                color="primary"
                variant="outlined"
              />
            ))}
          </Box>
        )}
      </Box>
      {/* Results Summary */}
      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          mb: 1
        }}
      >
        Showing {filteredTrainings.length} of {trainings.length} runs
        {selectedTags.length > 0 && ` (filtered by ${selectedTags.length} tag${selectedTags.length > 1 ? 's' : ''})`}
      </Typography>
      {/* Training List */}
      <QueryState
        query={{ data: isLoading || error ? undefined : trainings, error }}
        loading={
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        }
        errorText="Runs could not be loaded."
      >
        {() => (
          <List sx={{ maxHeight: 300, overflow: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            {filteredTrainings.length === 0 ? (
              <ListItem>
                <ListItemText
                  primary="No runs found"
                  secondary={
                    searchQuery || selectedTags.length > 0
                      ? 'Try adjusting your search or filters'
                      : 'No runs available'
                  }
                />
              </ListItem>
            ) : (
              filteredTrainings.map((training) => (
                <ListItem key={training._id} dense>
                  <Checkbox
                    checked={selectedTrainingIds.includes(training._id)}
                    onChange={() => onTrainingToggle(training._id)}
                    disabled={
                      !selectedTrainingIds.includes(training._id) && selectedTrainingIds.length >= maxSelections
                    }
                  />
                  <ListItemText
                    primary={training.name}
                    slotProps={{ secondary: { component: 'div' } }}
                    secondary={
                      <Box>
                        {training.description && (
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              mb: 0.5
                            }}
                          >
                            {training.description}
                          </Typography>
                        )}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'text.secondary'
                            }}
                          >
                            Status: {training.status}
                          </Typography>
                          {training.tags && training.tags.length > 0 && (
                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                              {training.tags.slice(0, 3).map((tag) => (
                                <Chip
                                  key={tag}
                                  label={tag}
                                  size="small"
                                  variant="outlined"
                                  sx={{ height: 16, fontSize: '0.7rem' }}
                                />
                              ))}
                              {training.tags.length > 3 && (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: 'text.secondary'
                                  }}
                                >
                                  +{training.tags.length - 3} more
                                </Typography>
                              )}
                            </Box>
                          )}
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
              ))
            )}
          </List>
        )}
      </QueryState>
      {/* Selection Summary */}
      <Typography variant="body2" sx={{ mt: 1, fontWeight: 500 }}>
        Selected: {selectedTrainingIds.length}/{maxSelections} trainings
      </Typography>
    </Box>
  );
};

export default TrainingSelector;
