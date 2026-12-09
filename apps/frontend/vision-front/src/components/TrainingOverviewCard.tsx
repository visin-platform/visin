import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  Grid,
  Stack,
  useTheme,
  Tooltip,
  Link,
  Button,
  Collapse
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  Storage as StorageIcon,
  Fingerprint as FingerprintIcon,
  CalendarToday as CalendarIcon,
  Update as UpdateIcon,
  Memory as ModelIcon,
  Speed as SpeedIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Timer as TimerIcon,
  ExpandMore as ExpandMoreIcon
} from '@mui/icons-material';
import { livePalette, tint, useCompactLayout } from '@visin/frontend-core';
import { Training, Epoch } from '../types';
import type { HubModelReference } from '../types/training';
import ModelCardDialog from './models/ModelCardDialog';
import ModelTryDialog from './models/ModelTryDialog';
import StoredModelDownloads from './models/StoredModelDownloads';
import { hubModelUrl, hubSpaceUrl } from '../utils/hubLinks';
import { isHubModel, modelTitle, storedCheckpoints } from '../utils/modelLinks';
import { costOf } from '../costing/costing';
import { discoverEpochMetrics } from '../taxonomy/discover';
import { useTaxonomy } from '../taxonomy/useTaxonomy';
import { pickHeadlineMetrics } from '../utils/headlineMetrics';
import { useCosting, useFormatCost } from '../costing/useCosting';

interface TrainingOverviewCardProps {
  training: Training;
  epochs: Epoch[];
}

const TrainingOverviewCard: React.FC<TrainingOverviewCardProps> = ({ training, epochs }) => {
  const theme = useTheme();
  // On a phone the numbers come first and the run's particulars (id, dataset, files, dates) fold away.
  const compact = useCompactLayout();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [cardFor, setCardFor] = useState<HubModelReference | null>(null);
  const [tryFor, setTryFor] = useState<HubModelReference | null>(null);
  const costing = useCosting();
  const formatCost = useFormatCost();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${(seconds / 60).toFixed(1)}m`;
    if (seconds < 86400) return `${(seconds / 3600).toFixed(1)}h`;
    return `${(seconds / 86400).toFixed(1)}d`;
  };

  const formatNumber = (value: number | undefined, decimals: number = 3): string => {
    if (typeof value === 'number' && !isNaN(value)) {
      return value.toFixed(decimals);
    }
    return 'N/A';
  };

  const calculateTrainingCost = () => {
    if (!epochs.length) return null;

    const totalSeconds = epochs.reduce((sum, epoch) => sum + (epoch.epoch_time || 0), 0);
    const { totalHours, cpuCost, gpuCost, totalCost } = costOf(totalSeconds, costing);

    // CPU and GPU are billed for the same wall-clock hours; they differ only in rate.
    return { totalHours, cpuHours: totalHours, gpuHours: totalHours, cpuCost, gpuCost, totalCost };
  };

  const costData = calculateTrainingCost();
  const lastEpoch = epochs.length > 0 ? epochs[epochs.length - 1] : null;
  const taxonomy = useTaxonomy();
  // Walks every epoch's results, so only when the epochs or the taxonomy change.
  const headlineMetrics = React.useMemo(
    () => pickHeadlineMetrics(discoverEpochMetrics(epochs), (key) => taxonomy.metric(key).direction === 'lower'),
    [epochs, taxonomy]
  );

  const InfoItem = ({
    icon,
    label,
    value,
    copyable = false
  }: {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    copyable?: boolean;
  }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start'
      }}
    >
      <Box sx={{ color: 'text.secondary', mr: 1.5, mt: 0.5 }}>{icon}</Box>
      <Box>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 500
          }}
        >
          {label}
        </Typography>
        <Tooltip title={copyable ? 'Click to copy' : ''} arrow placement="top">
          <Typography
            variant="body2"
            onClick={() => {
              if (copyable) navigator.clipboard.writeText(String(value));
            }}
            sx={{
              fontWeight: 500,
              fontFamily: copyable ? 'monospace' : 'inherit',
              cursor: copyable ? 'pointer' : 'default',
              '&:hover': copyable ? { color: 'primary.main' } : {}
            }}
          >
            {value}
          </Typography>
        </Tooltip>
      </Box>
    </Box>
  );

  const MetricCard = ({
    title,
    value,
    subValue,
    icon,
    color
  }: {
    title: string;
    value: string;
    subValue?: string;
    icon: React.ReactNode;
    color: string;
  }) => (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        height: '100%',
        bgcolor: tint(color, 0.04),
        borderColor: tint(color, 0.2),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          mb: 1
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            textTransform: 'uppercase'
          }}
        >
          {title}
        </Typography>
        <Box sx={{ color: color, opacity: 0.8 }}>{icon}</Box>
      </Box>
      <Box>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: 'text.primary'
          }}
        >
          {value}
        </Typography>
        {subValue && (
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary'
            }}
          >
            {subValue}
          </Typography>
        )}
      </Box>
    </Paper>
  );

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Grid container spacing={{ xs: 2, md: 4 }}>
          {/* Left Column: Info & Metadata */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 2, md: 1 } }}>
            <Stack spacing={3}>
              {/* The run's name, state and description are the page header's: said once. */}
              {compact && (
                <Button
                  onClick={() => setDetailsOpen((open) => !open)}
                  aria-expanded={detailsOpen}
                  endIcon={
                    <ExpandMoreIcon
                      sx={{ transform: detailsOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}
                    />
                  }
                  sx={{ justifyContent: 'space-between', color: 'text.primary', fontWeight: 600 }}
                >
                  Details
                </Button>
              )}

              <Collapse in={!compact || detailsOpen} sx={compact && !detailsOpen ? { mt: '0 !important' } : undefined}>
                <Stack spacing={2}>
                  <InfoItem
                    icon={<FingerprintIcon fontSize="small" />}
                    label="Training UUID"
                    value={training.uuid || 'Not available'}
                    copyable
                  />
                  <InfoItem
                    icon={<StorageIcon fontSize="small" />}
                    label="Dataset"
                    value={
                      training.dataset ? (
                        <>
                          {training.dataset.source === 'visin' && training.dataset.id ? (
                            <Link href={`/datasets/${training.dataset.id}`}>{training.dataset.name}</Link>
                          ) : (
                            training.dataset.name
                          )}
                          {training.dataset.revision && (
                            <Typography variant="caption" component="span" sx={{ display: 'block' }}>
                              Revision: {training.dataset.revision}
                            </Typography>
                          )}
                        </>
                      ) : (
                        training.datasetId || 'Not specified'
                      )
                    }
                  />
                  {training.models && training.models.length > 0 && (
                    <InfoItem
                      icon={<ModelIcon fontSize="small" />}
                      label={
                        training.models.filter(isHubModel).length + storedCheckpoints(training.models).length > 1
                          ? 'Models'
                          : 'Model'
                      }
                      value={
                        <>
                          {training.models.filter(isHubModel).map((model) => (
                            <Box key={model._id} component="span" sx={{ display: 'block' }}>
                              <Link href={hubModelUrl(model)} target="_blank" rel="noopener noreferrer">
                                {modelTitle(model)}
                              </Link>
                              {model.space ? (
                                <Link
                                  href={hubSpaceUrl(model.space)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  variant="caption"
                                  sx={{ ml: 1 }}
                                >
                                  Open demo
                                </Link>
                              ) : null}
                              <Link
                                component="button"
                                type="button"
                                variant="caption"
                                onClick={() => setTryFor(model)}
                                sx={{ ml: 1 }}
                              >
                                Try it
                              </Link>
                              <Link
                                component="button"
                                type="button"
                                variant="caption"
                                onClick={() => setCardFor(model)}
                                sx={{ ml: 1 }}
                              >
                                Model card
                              </Link>
                              {(model.path || model.epoch !== undefined) && (
                                <Typography variant="caption" component="span" sx={{ display: 'block' }}>
                                  {[model.path, model.epoch !== undefined ? `epoch ${model.epoch}` : undefined]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </Typography>
                              )}
                            </Box>
                          ))}
                          {storedCheckpoints(training.models).map((group) => (
                            <Box key={group[0]._id} component="span" sx={{ display: 'block', mt: 0.5 }}>
                              <Typography variant="body2" component="span" sx={{ display: 'block' }}>
                                {modelTitle(group[0])}
                                {group[0].epoch !== undefined ? ` · epoch ${group[0].epoch}` : ''}
                              </Typography>
                              <StoredModelDownloads trainingId={training._id} models={group} />
                            </Box>
                          ))}
                        </>
                      }
                    />
                  )}
                  <InfoItem
                    icon={<CalendarIcon fontSize="small" />}
                    label="Created At"
                    value={formatDate(training.createdAt)}
                  />
                  <InfoItem
                    icon={<UpdateIcon fontSize="small" />}
                    label="Last Updated"
                    value={formatDate(training.updatedAt)}
                  />
                </Stack>
              </Collapse>
            </Stack>
          </Grid>

          {/* Right Column: Metrics & Stats */}
          <Grid size={{ xs: 12, md: 8 }} sx={{ order: { xs: 1, md: 2 } }}>
            <Stack spacing={3}>
              <Box>
                <Typography
                  variant="subtitle2"
                  gutterBottom
                  sx={{
                    fontWeight: 600,
                    color: 'text.secondary'
                  }}
                >
                  Training Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6, sm: 3 }}>
                    <MetricCard
                      title="Epochs"
                      value={epochs.length.toString()}
                      icon={<SpeedIcon />}
                      color={livePalette(theme).primary.main}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 3 }}>
                    <MetricCard
                      title="Total Time"
                      value={formatTime(epochs.reduce((sum, epoch) => sum + (epoch.epoch_time || 0), 0))}
                      icon={<AccessTimeIcon />}
                      color={livePalette(theme).info.main}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 3 }}>
                    <MetricCard
                      title="Avg / Epoch"
                      value={
                        epochs.length
                          ? formatTime(epochs.reduce((sum, epoch) => sum + (epoch.epoch_time || 0), 0) / epochs.length)
                          : '-'
                      }
                      icon={<TimerIcon />}
                      color={livePalette(theme).secondary.main}
                    />
                  </Grid>
                  {/* With no rates set there is no price: a phone has no room for a card that says "-". */}
                  {(!compact || costData?.totalCost !== undefined) && (
                    <Grid size={{ xs: 6, sm: 3 }}>
                      <MetricCard
                        title="Est. Cost"
                        value={costData ? formatCost(costData.totalCost) : '-'}
                        subValue={
                          costData
                            ? `CPU: ${formatCost(costData.cpuCost)} | GPU: ${formatCost(costData.gpuCost)}`
                            : undefined
                        }
                        icon={<MoneyIcon />}
                        color={livePalette(theme).warning.main}
                      />
                    </Grid>
                  )}
                </Grid>
              </Box>

              {lastEpoch && (
                <Box>
                  <Typography
                    variant="subtitle2"
                    gutterBottom
                    sx={{
                      fontWeight: 600,
                      color: 'text.secondary'
                    }}
                  >
                    Latest Performance (Epoch {lastEpoch.epoch})
                  </Typography>
                  <Grid container spacing={2}>
                    {headlineMetrics.flatMap((key) => {
                      const metric = taxonomy.metric(key);
                      const lower = metric.direction === 'lower';
                      const palette = livePalette(theme)[lower ? 'error' : 'success'];
                      return (['train', 'val'] as const).map((split) => (
                        <Grid key={`${split}-${key}`} size={{ xs: 6, sm: 3 }}>
                          <MetricCard
                            title={`${split === 'train' ? 'Train' : 'Val'} ${metric.label}`}
                            value={formatNumber(lastEpoch.results?.[split]?.[key] as number | undefined)}
                            icon={lower ? <TrendingDownIcon /> : <TrendingUpIcon />}
                            color={split === 'train' ? palette.main : palette.dark}
                          />
                        </Grid>
                      ));
                    })}
                  </Grid>
                </Box>
              )}
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
      {tryFor && <ModelTryDialog trainingId={training._id} model={tryFor} onClose={() => setTryFor(null)} />}
      {cardFor && <ModelCardDialog trainingId={training._id} model={cardFor} onClose={() => setCardFor(null)} />}
    </Card>
  );
};

export default TrainingOverviewCard;
