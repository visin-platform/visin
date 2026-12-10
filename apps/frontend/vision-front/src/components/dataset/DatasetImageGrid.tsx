import { ContentSkeleton } from '../common/ContentSkeleton';
import { EmptyState, errorMessage, QueryState } from '@visin/frontend-core';
import { ImageOutlined } from '@mui/icons-material';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardMedia,
  Chip,
  Button,
  Pagination,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { DatasetItem } from '../../services/datasetService';
import { useDatasetImages } from '../../queries/useDatasets';

const PAGE_SIZE = 60;

interface DatasetImageGridProps {
  datasetId: string;
  groups: { name: string; images: number }[];
  onOpen: (item: DatasetItem) => void;
}

/** A page of thumbnails, filterable by group and file name. */
const DatasetImageGrid: React.FC<DatasetImageGridProps> = ({ datasetId, groups, onOpen }) => {
  const imageGroups = groups.filter((group) => group.images > 0);
  const [group, setGroup] = useState<string | undefined>(undefined);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Debounce typing; a new filter starts from the first page.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isFetching, error } = useDatasetImages(datasetId, group, search, page, PAGE_SIZE);

  const selectGroup = (name?: string) => {
    setGroup(name);
    setPage(1);
  };

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2, alignItems: { sm: 'center' } }}>
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap', flexGrow: 1 }}>
          <Chip
            label="All"
            color={group === undefined ? 'primary' : 'default'}
            onClick={() => selectGroup(undefined)}
          />
          {imageGroups.map((option) => (
            <Chip
              key={option.name}
              label={`${option.name} · ${option.images.toLocaleString()}`}
              color={group === option.name ? 'primary' : 'default'}
              onClick={() => selectGroup(option.name)}
            />
          ))}
        </Stack>
        <TextField
          size="small"
          label="Search file name"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </Stack>

      {error && data && <Alert severity="error">{errorMessage(error, 'Could not load images')}</Alert>}
      <QueryState
        query={{ data, error }}
        loading={<ContentSkeleton label="Loading dataset images" cards />}
        errorText="Could not load images"
        isEmpty={(page) => page.items.length === 0}
        empty={
          <EmptyState
            icon={<ImageOutlined />}
            title="No images match."
            description="Try a different file name or image group."
            action={
              <Button
                variant="contained"
                onClick={() => {
                  setSearchInput('');
                  setSearch('');
                  selectGroup(undefined);
                }}
              >
                Clear filters
              </Button>
            }
          />
        }
      >
        {() => (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, 1fr)',
                sm: 'repeat(3, 1fr)',
                md: 'repeat(4, 1fr)',
                lg: 'repeat(6, 1fr)'
              },
              gap: 1.5,
              opacity: isFetching ? 0.6 : 1
            }}
          >
            {data?.items.map((item) => (
              <Card key={item._id} variant="outlined">
                <CardActionArea onClick={() => onOpen(item)}>
                  <CardMedia
                    component="img"
                    image={item.thumbnailUrl}
                    alt={item.path}
                    loading="lazy"
                    sx={{ height: 120, objectFit: 'cover', bgcolor: 'action.hover' }}
                  />
                  <Box sx={{ px: 1, py: 0.5 }}>
                    <Typography variant="caption" noWrap title={item.path} sx={{ display: 'block' }}>
                      {item.path.slice(item.path.lastIndexOf('/') + 1)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {item.group}
                      {item.variant ? ` · ${item.variant}` : ''}
                    </Typography>
                  </Box>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        )}
      </QueryState>
      {data && data.pagination.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Pagination
            count={data.pagination.pages}
            page={page}
            onChange={(_event, value) => setPage(value)}
            siblingCount={0}
          />
        </Box>
      )}
    </Box>
  );
};

export default DatasetImageGrid;
