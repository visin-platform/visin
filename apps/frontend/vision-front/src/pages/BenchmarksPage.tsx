import { useWriteCapabilities } from '../queries/useWriteCapabilities';
import React, { useState } from 'react';
import {
  PageHeader,
  useCompactLayout,
  livePalette,
  tint,
  ConfirmDialog,
  usePageTitle,
  logError,
  Loader,
  TableRegion
} from '@visin/frontend-core';
import { MobileListRow } from '../components/common/MobileList';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Alert,
  Collapse,
  useTheme,
  Container
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon
} from '@mui/icons-material';
import { Benchmark } from '@/types';
import { useBenchmarks, useDeleteBenchmark } from '../queries/useBenchmarks';

/** One benchmark's figures, averaged over the devices it ran on. */
const summarizeBenchmark = (benchmark: Benchmark) => {
  // Calculate aggregated metrics for the benchmark
  const totalModels = benchmark.results.length;
  const avgFps = benchmark.results.reduce((sum, result) => sum + (result.fps || 0), 0) / totalModels;

  const totalParams = benchmark.results.reduce((sum, result) => sum + (result.total_parameters || 0), 0) / totalModels;
  const totalParamsM = totalParams ? (totalParams / 1000000).toFixed(2) : 'N/A';

  const avgFlops = benchmark.results.reduce((sum, result) => sum + (result.flops_giga || 0), 0) / totalModels;
  const avgFlopsG = avgFlops > 0 ? avgFlops.toFixed(2) : 'N/A';

  // Calculate mean time for GPU and CPU separately
  const gpuResults = benchmark.results.filter(
    (result) =>
      result.device_type === 'cuda' ||
      result.device?.toLowerCase().includes('gpu') ||
      result.device?.toLowerCase().includes('cuda')
  );
  const cpuResults = benchmark.results.filter(
    (result) => result.device_type === 'cpu' || result.device?.toLowerCase().includes('cpu')
  );

  const meanTimeGpu =
    gpuResults.length > 0
      ? gpuResults.reduce((sum, result) => sum + (result.mean_time_ms || 0), 0) / gpuResults.length
      : 0;
  const meanTimeCpu =
    cpuResults.length > 0
      ? cpuResults.reduce((sum, result) => sum + (result.mean_time_ms || 0), 0) / cpuResults.length
      : 0;

  // Calculate standard deviation for GPU and CPU times
  const stdTimeGpu =
    gpuResults.length > 0
      ? gpuResults.reduce((sum, result) => sum + (result.std_time_ms || 0), 0) / gpuResults.length
      : 0;
  const stdTimeCpu =
    cpuResults.length > 0
      ? cpuResults.reduce((sum, result) => sum + (result.std_time_ms || 0), 0) / cpuResults.length
      : 0;
  return { avgFps, totalParamsM, avgFlopsG, meanTimeGpu, meanTimeCpu, stdTimeGpu, stdTimeCpu };
};

const benchmarkTrainingName = (benchmark: Benchmark) =>
  benchmark.training_id && typeof benchmark.training_id === 'object' && 'name' in benchmark.training_id
    ? benchmark.training_id.name
    : benchmark.training_uuid
      ? 'Unknown Run'
      : 'Standalone';

const BenchmarksPage: React.FC = () => {
  usePageTitle('Benchmarks - Vision');
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [benchmarkToDelete, setBenchmarkToDelete] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const navigate = useNavigate();
  const theme = useTheme();
  const compact = useCompactLayout();

  const { data, isLoading: loading, refetch: loadBenchmarks } = useBenchmarks();

  const benchmarks: Benchmark[] = data?.data.benchmarks || [];

  const deleteMutation = useDeleteBenchmark(undefined, {
    onSuccess: () => {
      setDeleteDialogOpen(false);
      setBenchmarkToDelete(null);
    },
    onError: (err) => {
      setError('Failed to delete benchmark');
      logError('Error deleting benchmark:', err);
    }
  });

  const handleDeleteBenchmark = (id: string) => {
    setBenchmarkToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!benchmarkToDelete) return;
    deleteMutation.mutate(benchmarkToDelete);
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setBenchmarkToDelete(null);
  };

  const toggleRowExpanded = (benchmarkId: string) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(benchmarkId)) {
      newExpandedRows.delete(benchmarkId);
    } else {
      newExpandedRows.add(benchmarkId);
    }
    setExpandedRows(newExpandedRows);
  };

  // Check if user has permission to delete benchmarks (owner or admin role)
  const canDeleteBenchmarks = useWriteCapabilities(
    'benchmark',
    benchmarks.map((row) => row._id)
  );

  const handleRowClick = (benchmark: Benchmark) => {
    if (benchmark.training_id && typeof benchmark.training_id === 'object' && '_id' in benchmark.training_id) {
      navigate(`/trainings/${benchmark.training_id._id}?tab=benchmarks`);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  if (loading && benchmarks.length === 0) {
    return <Loader message="Loading benchmarks" fullHeight={false} />;
  }

  return (
    <Container maxWidth="xl" sx={{ pb: 4 }}>
      <PageHeader
        title="Benchmarks"
        subtitle="Performance benchmarking results for model evaluation"
        actions={
          <Tooltip title="Refresh">
            <IconButton aria-label="Refresh" onClick={() => loadBenchmarks()}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        }
      />
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {compact ? (
        <Paper elevation={0} sx={{ border: `1px solid ${livePalette(theme).divider}`, overflow: 'hidden' }}>
          {benchmarks.map((benchmark) => {
            const { avgFps, totalParamsM, avgFlopsG, meanTimeGpu, meanTimeCpu } = summarizeBenchmark(benchmark);
            const trainingId =
              benchmark.training_id && typeof benchmark.training_id === 'object' && '_id' in benchmark.training_id
                ? benchmark.training_id._id
                : null;
            const name = benchmarkTrainingName(benchmark);
            return (
              <MobileListRow
                key={benchmark._id}
                to={trainingId ? `/trainings/${trainingId}?tab=benchmarks` : undefined}
                title={name}
                figures={[
                  { label: 'Mean FPS', value: avgFps.toFixed(2) },
                  { label: 'Params (M)', value: totalParamsM },
                  { label: 'FLOPs (G)', value: avgFlopsG },
                  { label: 'GPU ms', value: meanTimeGpu > 0 ? meanTimeGpu.toFixed(2) : 'N/A' },
                  { label: 'CPU ms', value: meanTimeCpu > 0 ? meanTimeCpu.toFixed(2) : 'N/A' }
                ]}
                footer={formatTimestamp(benchmark.timestamp)}
                actionsLabel={`Actions for ${name} benchmark`}
                actions={
                  canDeleteBenchmarks(benchmark._id)
                    ? [
                        {
                          label: 'Delete',
                          icon: <DeleteIcon fontSize="small" />,
                          onClick: () => handleDeleteBenchmark(benchmark._id),
                          danger: true
                        }
                      ]
                    : []
                }
              />
            );
          })}
        </Paper>
      ) : (
        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            border: `1px solid ${livePalette(theme).divider}`,
            overflow: 'hidden'
          }}
        >
          <TableRegion label="Benchmark results">
            <Table aria-label="Benchmarks">
              <TableHead>
                <TableRow sx={{ bgcolor: tint(livePalette(theme).primary.main, 0.02) }}>
                  <TableCell sx={{ fontWeight: 600 }}>Details</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Run Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Mean FPS</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Parameters (M)</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>FLOPs (G)</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Mean Time (ms) GPU</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Mean Time (ms) CPU</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Timestamp</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {benchmarks.map((benchmark) => {
                  const isExpanded = expandedRows.has(benchmark._id);
                  const displayed = new Set([
                    'fps',
                    'mean_time_ms',
                    'std_time_ms',
                    'gpu_memory_mean_mb',
                    'gpu_memory_max_mb',
                    'baseline_gpu_memory_mb',
                    'ram_memory_mean_mb',
                    'ram_memory_max_mb',
                    'baseline_ram_memory_mb',
                    'image_size',
                    'flops_giga'
                  ]);
                  const extraFields = [
                    ...new Set(
                      benchmark.results.flatMap((result) =>
                        Object.entries(result)
                          .filter(
                            ([key, value]) => !displayed.has(key) && typeof value === 'number' && Number.isFinite(value)
                          )
                          .map(([key]) => key)
                      )
                    )
                  ].sort();

                  const { avgFps, totalParamsM, avgFlopsG, meanTimeGpu, meanTimeCpu, stdTimeGpu, stdTimeCpu } =
                    summarizeBenchmark(benchmark);

                  return (
                    <React.Fragment key={benchmark._id}>
                      <TableRow
                        key={benchmark._id}
                        onClick={() => handleRowClick(benchmark)}
                        sx={{
                          cursor:
                            benchmark.training_id &&
                            typeof benchmark.training_id === 'object' &&
                            '_id' in benchmark.training_id
                              ? 'pointer'
                              : 'default',
                          '&:hover': {
                            backgroundColor:
                              benchmark.training_id &&
                              typeof benchmark.training_id === 'object' &&
                              '_id' in benchmark.training_id
                                ? 'action.hover'
                                : 'inherit'
                          }
                        }}
                      >
                        <TableCell>
                          <IconButton
                            size="small"
                            aria-label={`${isExpanded ? 'Hide' : 'Show'} details of ${benchmarkTrainingName(benchmark)}`}
                            aria-expanded={isExpanded}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleRowExpanded(benchmark._id);
                            }}
                          >
                            {isExpanded ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                          </IconButton>
                        </TableCell>
                        <TableCell>
                          {benchmark.training_id &&
                          typeof benchmark.training_id === 'object' &&
                          '_id' in benchmark.training_id ? (
                            <RouterLink
                              to={`/trainings/${benchmark.training_id._id}?tab=benchmarks`}
                              onClick={(event) => event.stopPropagation()}
                            >
                              {benchmarkTrainingName(benchmark)}
                            </RouterLink>
                          ) : (
                            benchmarkTrainingName(benchmark)
                          )}
                        </TableCell>
                        <TableCell>{avgFps.toFixed(2)}</TableCell>
                        <TableCell>{totalParamsM}</TableCell>
                        <TableCell>{avgFlopsG}</TableCell>
                        <TableCell>
                          {meanTimeGpu > 0 ? `${meanTimeGpu.toFixed(2)} ± ${stdTimeGpu.toFixed(2)}` : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {meanTimeCpu > 0 ? `${meanTimeCpu.toFixed(2)} ± ${stdTimeCpu.toFixed(2)}` : 'N/A'}
                        </TableCell>
                        <TableCell>{formatTimestamp(benchmark.timestamp)}</TableCell>
                        <TableCell>
                          {canDeleteBenchmarks(benchmark._id) && (
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                color="error"
                                aria-label={`Delete benchmark of ${benchmarkTrainingName(benchmark)}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteBenchmark(benchmark._id);
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={9}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box sx={{ margin: 1 }}>
                              <Typography variant="h6" gutterBottom component="div">
                                Benchmark Results Details
                              </Typography>
                              <Table size="small" aria-label={`Results of ${benchmarkTrainingName(benchmark)}`}>
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Device</TableCell>
                                    <TableCell>Framework</TableCell>
                                    <TableCell>FPS</TableCell>
                                    <TableCell>Mean Time (ms)</TableCell>
                                    <TableCell>GPU Memory (GB)</TableCell>
                                    <TableCell>CPU Memory (GB)</TableCell>
                                    <TableCell>Image Size</TableCell>
                                    <TableCell>FLOPs (G)</TableCell>
                                    {extraFields.map((field) => (
                                      <TableCell key={field}>{field}</TableCell>
                                    ))}
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {benchmark.results.map((result, resultIndex) => {
                                    const fps = result.fps || 0;
                                    const meanTime = result.mean_time_ms || (fps > 0 ? 1000 / fps : 0);
                                    const stdTime = result.std_time_ms || 0;
                                    const cpuMemory =
                                      (result.ram_memory_mean_mb ||
                                        result.ram_memory_max_mb ||
                                        result.baseline_ram_memory_mb ||
                                        0) / 1024;
                                    const gpuMemory =
                                      (result.gpu_memory_mean_mb ||
                                        result.gpu_memory_max_mb ||
                                        result.baseline_gpu_memory_mb ||
                                        0) / 1024;
                                    const imageSize = result.image_size || 'N/A';
                                    const flopsG = result.flops_giga ? result.flops_giga.toFixed(2) : 'N/A';

                                    return (
                                      <TableRow key={`${benchmark._id}-result-${resultIndex}`}>
                                        <TableCell>{result.device || 'N/A'}</TableCell>
                                        <TableCell>{result.backbone || 'N/A'}</TableCell>
                                        <TableCell>{fps.toFixed(2)}</TableCell>
                                        <TableCell>
                                          {meanTime > 0 ? `${meanTime.toFixed(2)} ± ${stdTime.toFixed(2)}` : 'N/A'}
                                        </TableCell>
                                        <TableCell>{gpuMemory.toFixed(2)}</TableCell>
                                        <TableCell>{cpuMemory.toFixed(2)}</TableCell>
                                        <TableCell>{imageSize}</TableCell>
                                        <TableCell>{flopsG}</TableCell>
                                        {extraFields.map((field) => (
                                          <TableCell key={field}>
                                            {typeof result[field] === 'number' ? String(result[field]) : '—'}
                                          </TableCell>
                                        ))}
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </TableRegion>
        </Paper>
      )}
      {benchmarks.length === 0 && !loading && (
        <Box
          sx={{
            textAlign: 'center',
            py: 6
          }}
        >
          <Typography variant="h6" color="textSecondary">
            No benchmarks found
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Benchmarks are speed and memory measurements that a run reports from its benchmark stage. None match here
            yet.
          </Typography>
        </Box>
      )}
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete Benchmark"
        confirmLabel="Delete"
        busyLabel="Deleting..."
        busy={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      >
        Are you sure you want to delete this benchmark? This action cannot be undone.
      </ConfirmDialog>
    </Container>
  );
};

export default BenchmarksPage;
