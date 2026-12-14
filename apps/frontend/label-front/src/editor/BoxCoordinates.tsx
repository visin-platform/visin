import { useId, useState, type FormEvent } from 'react';
import { Alert, Box, Button, MenuItem, Stack, TextField } from '@mui/material';
import type { BoxObject, JobClass } from '../types';
import { MIN_BOX_SIZE } from './boxes';
import type { EditorDocument } from './EditorDocument';
import { newBoxId } from './ids';

interface BoxCoordinatesProps {
  doc: EditorDocument;
  classes: JobClass[];
  selected?: BoxObject;
}

export function BoxCoordinates({ doc, classes, selected }: BoxCoordinatesProps) {
  const titleId = useId();
  const [message, setMessage] = useState('');
  const initial = selected?.bbox ?? [0, 0, MIN_BOX_SIZE, MIN_BOX_SIZE];
  const version = `${selected?.id ?? 'new'}:${initial.join(',')}`;
  const [draft, setDraft] = useState<{ version: string; values: string[] }>();
  const values = draft?.version === version ? draft.values : initial.map(String);
  const boxClasses = classes.filter((entry) => entry.tools.includes('box'));
  if (!selected && boxClasses.length === 0) return null;

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const x = Number(data.get('x'));
    const y = Number(data.get('y'));
    const w = Number(data.get('width'));
    const h = Number(data.get('height'));
    if (
      ![x, y, w, h].every(Number.isFinite) ||
      x < 0 ||
      y < 0 ||
      w < MIN_BOX_SIZE ||
      h < MIN_BOX_SIZE ||
      x + w > doc.width ||
      y + h > doc.height
    ) {
      setMessage(
        `Enter a box inside the ${doc.width} × ${doc.height} frame with a width and height of at least ${MIN_BOX_SIZE} pixels.`
      );
      return;
    }
    const bbox: BoxObject['bbox'] = [x, y, w, h];
    if (selected) {
      doc.beginGesture();
      doc.previewBox(selected.id, bbox);
      doc.commitGesture();
    } else {
      const classKey = data.get('class');
      if (typeof classKey !== 'string' || !boxClasses.some((entry) => entry.key === classKey)) return;
      doc.addBox({ id: newBoxId(), bbox, classKey, source: 'human' });
    }
    setMessage('');
    setDraft(undefined);
  };

  return (
    <Stack component="form" aria-labelledby={titleId} onSubmit={save} spacing={1} sx={{ p: 1.5 }}>
      <Box id={titleId} sx={{ typography: 'subtitle2' }}>
        {selected ? 'Edit box coordinates' : 'Add a box by coordinates'}
      </Box>
      {!selected && (
        <TextField select size="small" label="Box class" name="class" defaultValue={boxClasses[0].key}>
          {boxClasses.map((entry) => (
            <MenuItem key={entry.key} value={entry.key}>
              {entry.name}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
        {(['x', 'y', 'width', 'height'] as const).map((field, index) => (
          <TextField
            key={field}
            required
            size="small"
            type="number"
            name={field}
            label={['X (px)', 'Y (px)', 'Width (px)', 'Height (px)'][index]}
            value={values[index]}
            onChange={(event) => {
              setDraft({ version, values: values.map((value, i) => (i === index ? event.target.value : value)) });
              setMessage('');
            }}
            slotProps={{ htmlInput: { min: 0, step: 'any' } }}
          />
        ))}
      </Box>
      {message && <Alert severity="error">{message}</Alert>}
      <Button type="submit">{selected ? 'Update box' : 'Add box'}</Button>
    </Stack>
  );
}
