import React, { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material';
import { surface } from '@visin/frontend-core';
import type { TrainingComparison } from '@/types';
import { configDiff, type SettingRow } from '@/utils/configDiff';

interface ConfigDifferencesProps {
  comparisonData: TrainingComparison[];
}

const valueSx = { fontFamily: 'monospace', fontSize: '0.8125rem', wordBreak: 'break-word', verticalAlign: 'top' };

const SettingRows: React.FC<{ rows: SettingRow[]; muted?: boolean }> = ({ rows, muted = false }) => (
  <>
    {rows.map((row) => (
      <TableRow key={row.path}>
        <TableCell component="th" scope="row" sx={{ ...valueSx, fontWeight: 600 }}>
          {row.path}
        </TableCell>
        {row.values.map((value, index) => (
          <TableCell key={index} sx={{ ...valueSx, color: muted ? 'text.secondary' : 'text.primary' }}>
            {value === undefined ? (
              <Box component="span" sx={{ color: 'text.disabled' }} aria-label="not set">
                -
              </Box>
            ) : (
              value
            )}
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

/**
 * "What differed": the settings that were not the same in every compared run, which is the first thing to know
 * before reading their metrics. Settings every run shared are one click away.
 */
const ConfigDifferences: React.FC<ConfigDifferencesProps> = ({ comparisonData }) => {
  const [showShared, setShowShared] = useState(false);
  const diff = useMemo(
    () =>
      configDiff(
        comparisonData.map((item) => ({
          id: String(item.training._id),
          name: item.training.name,
          config: item.config?.data
        }))
      ),
    [comparisonData]
  );

  const enough = diff.runs.length >= 2;

  return (
    <Paper
      component="section"
      aria-labelledby="config-differences"
      sx={{ mb: 4, bgcolor: surface.sunken, border: `1px solid ${surface.divider}` }}
    >
      <Box sx={{ p: 3, pb: 2 }}>
        <Typography id="config-differences" variant="h6" sx={{ fontWeight: 600 }}>
          What differed
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
          {!enough
            ? 'Settings can be compared once at least two of these runs report a config.'
            : diff.differing.length === 0
              ? `Every setting was the same in these ${diff.runs.length} runs.`
              : `${diff.differing.length} setting${diff.differing.length === 1 ? '' : 's'} differed between these runs; ${diff.same.length} were the same.`}
        </Typography>
      </Box>

      {enough && (diff.differing.length > 0 || showShared) && (
        <TableContainer>
          <Table size="small" aria-label="Settings by run">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Setting</TableCell>
                {diff.runs.map((run) => (
                  <TableCell key={run.id} sx={{ fontWeight: 600 }}>
                    {run.name}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              <SettingRows rows={diff.differing} />
              {showShared && <SettingRows rows={diff.same} muted />}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {(enough && diff.same.length > 0) || diff.without.length > 0 ? (
        <Box sx={{ px: 3, py: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
          {enough && diff.same.length > 0 && (
            <Button size="small" onClick={() => setShowShared((open) => !open)}>
              {showShared ? 'Hide shared settings' : `Show ${diff.same.length} shared settings`}
            </Button>
          )}
          {diff.without.length > 0 && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No config: {diff.without.map((run) => run.name).join(', ')}
            </Typography>
          )}
        </Box>
      ) : null}
    </Paper>
  );
};

export default ConfigDifferences;
