import { QueryState } from '@visin/frontend-core';
import React from 'react';
import { Alert, Box, CircularProgress, MenuItem, Pagination, Paper, TextField, Typography } from '@mui/material';
import type { JudgeDisagreementQuery, JudgePair, Suite } from '../../types/evaluation';
import JudgeCrop from './JudgeCrop';
import CropSourcePicker, { type CropSource } from './CropSourcePicker';
import { useJudgeDisagreements } from '../../queries/useEvaluations';

export interface JudgeTransition {
  field: string;
  a: string;
  b: string;
}

const otherFields = (values: Record<string, string> | undefined, selected: string) =>
  Object.entries(values ?? {})
    .filter(([key]) => key !== selected)
    .map(([key, value]) => `${key}: ${value}`)
    .join(' · ');

interface JudgeDisagreementsProps {
  first: string;
  second: string;
  suite: Suite;
  pair: JudgePair;
  transition?: JudgeTransition;
  /** what to call the two sides; the second is the annotator when a model is audited against it */
  labels?: { first: string; second: string };
  /** the second side is the reference itself, so it is not shown or filtered a second time */
  secondIsReference?: boolean;
}

const JudgeDisagreements: React.FC<JudgeDisagreementsProps> = ({
  first,
  second,
  suite,
  pair,
  transition,
  labels = { first: 'First', second: 'Second' },
  secondIsReference = false
}) => {
  const fields = suite.protocol.samples?.fields ?? [];
  const [field, setField] = React.useState(fields.find((item) => item.key === 'outcome')?.key ?? fields[0]?.key ?? '');
  const [className, setClassName] = React.useState('');
  const [size, setSize] = React.useState('');
  const [role, setRole] = React.useState('');
  const [firstValue, setFirstValue] = React.useState('');
  const [secondValue, setSecondValue] = React.useState('');
  const [reference, setReference] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [source, setSource] = React.useState<CropSource>({ datasetId: '', group: '' });

  React.useEffect(() => {
    if (!transition) return;
    setField(transition.field);
    setFirstValue(transition.a);
    setSecondValue(transition.b);
    setReference('');
    setPage(1);
  }, [transition]);

  const query: JudgeDisagreementQuery = {
    field,
    class: className || undefined,
    size: size || undefined,
    role: role || undefined,
    a: firstValue || undefined,
    b: secondValue || undefined,
    reference: reference || undefined,
    page,
    limit: 10
  };
  const rows = useJudgeDisagreements(first, second, query, Boolean(field));
  const fieldValues = fields.find((item) => item.key === field)?.values ?? [];
  const roles = [
    ...new Set(
      pair.fields.flatMap((item) =>
        item.groups
          .filter((groupRow) => groupRow.groupBy === 'role' && groupRow.value)
          .map((groupRow) => groupRow.value!)
      )
    )
  ];
  const change = (setter: (value: string) => void) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setter(event.target.value);
    setPage(1);
  };
  const select = (
    label: string,
    value: string,
    options: string[],
    setter: (value: string) => void,
    disabled = false
  ) => (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      onChange={change(setter)}
      disabled={disabled}
      sx={{ minWidth: 150 }}
    >
      <MenuItem value="">
        <em>Any</em>
      </MenuItem>
      {options.map((option) => (
        <MenuItem key={option} value={option}>
          {option}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <section aria-labelledby="disagreements-heading">
      <Typography id="disagreements-heading" variant="h6" gutterBottom>
        Browse disagreements
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <TextField
          select
          size="small"
          label="Decision field"
          value={field}
          onChange={(event) => {
            setField(event.target.value);
            setFirstValue('');
            setSecondValue('');
            setReference('');
            setPage(1);
          }}
          sx={{ minWidth: 150 }}
        >
          {fields.map((item) => (
            <MenuItem key={item.key} value={item.key}>
              {item.key}
            </MenuItem>
          ))}
        </TextField>
        {select(`${labels.first} value`, firstValue, fieldValues, setFirstValue)}
        {select(`${labels.second} value`, secondValue, fieldValues, setSecondValue)}
        {select(
          'Class',
          className,
          suite.protocol.classes.map((item) => item.id),
          setClassName
        )}
        {select(
          'Size',
          size,
          suite.protocol.conditions.map((item) => item.name),
          setSize
        )}
        {select('Role', role, roles, setRole)}
        {!secondIsReference &&
          select('Annotator value', reference, fieldValues, setReference, !pair.referenceEvaluationId)}
      </Box>
      <CropSourcePicker value={source} onChange={setSource} />
      <QueryState
        query={rows}
        loading={<CircularProgress />}
        errorText="Could not load disagreements."
        isEmpty={(data) => !data.samples.length}
        empty={<Alert severity="info">No disagreements match these filters.</Alert>}
      >
        {(data) => (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {data.pagination.total.toLocaleString()} matching samples
            </Typography>
            {data.samples.map((sample) => (
              <Paper key={sample.id} variant="outlined" sx={{ p: 2 }}>
                <Typography variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                  {sample.id}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {Object.entries(sample.attrs)
                    .filter(([key]) => key !== 'bbox')
                    .map(([key, value]) => `${key}: ${String(value)}`)
                    .join(' · ')}
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(180px, 1fr) 2fr' },
                    gap: 2,
                    mt: 1
                  }}
                >
                  <JudgeCrop sample={sample} datasetId={source.datasetId} group={source.group} />
                  <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    <Typography variant="body2">
                      <strong>{labels.first}:</strong> {sample.a.fields[field] ?? 'Not recorded'}
                    </Typography>
                    {otherFields(sample.a.fields, field) && (
                      <Typography variant="body2" color="text.secondary">
                        {otherFields(sample.a.fields, field)}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {sample.a.raw ?? 'Raw reply not recorded'}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>{labels.second}:</strong> {sample.b.fields[field] ?? 'Not recorded'}
                    </Typography>
                    {otherFields(sample.b.fields, field) && (
                      <Typography variant="body2" color="text.secondary">
                        {otherFields(sample.b.fields, field)}
                      </Typography>
                    )}
                    {/* A person's decision has no raw reply, and when the second side is the reference it is not repeated. */}
                    {!secondIsReference && (
                      <Typography variant="body2" color="text.secondary">
                        {sample.b.raw ?? 'Raw reply not recorded'}
                      </Typography>
                    )}
                    {!secondIsReference && (
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        <strong>Annotator:</strong> {sample.reference?.fields?.[field] ?? 'Not recorded'}
                      </Typography>
                    )}
                    {!secondIsReference && otherFields(sample.reference?.fields, field) && (
                      <Typography variant="body2" color="text.secondary">
                        {otherFields(sample.reference?.fields, field)}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Paper>
            ))}
            {data.pagination.pages > 1 && (
              <Pagination
                count={data.pagination.pages}
                page={page}
                onChange={(_event, value) => setPage(value)}
                aria-label="Disagreement pages"
              />
            )}
          </Box>
        )}
      </QueryState>
    </section>
  );
};

export default JudgeDisagreements;
