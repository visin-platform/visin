import React, { useRef, useState, useSyncExternalStore } from 'react';
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  MenuItem,
  TextField,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { Disclosure } from '@visin/frontend-core';
import { Close, DeleteOutlined } from '@mui/icons-material';
import type { JobClass } from '../types';
import type { EditorDocument } from './EditorDocument';
import { PointCoordinates } from './PointCoordinates';
import { BoxCoordinates } from './BoxCoordinates';

export interface ObjectListProps {
  doc: EditorDocument;
  classes: JobClass[];
  colorOf: (jobClass: JobClass) => string;
  onClose: () => void;
  readOnly: boolean;
  brushRadius?: number;
  segmentControls?: React.ReactNode;
}

/**
 * The boxes on this frame, in a side panel the annotator opens when they need it
 * (`O`): to find a small box among many, to see which a model drew and how sure
 * it was, or to delete one that is hard to click.
 */
const ObjectList: React.FC<ObjectListProps> = ({
  doc,
  classes,
  colorOf,
  onClose,
  readOnly,
  brushRadius = 12,
  segmentControls
}) => {
  const closeButton = useRef<HTMLButtonElement>(null);
  useSyncExternalStore(doc.subscribe, doc.getVersion);
  const classOf = new Map(classes.map((entry) => [entry.key, entry]));

  const maskClasses = classes.filter((entry) => entry.tools.includes('mask'));
  const selected = doc.boxes.find((box) => box.id === doc.selectedId);
  const [sample, setSample] = useState<{ document: EditorDocument; x: number; y: number }>();
  const point = sample?.document === doc ? sample : undefined;
  const maskValue = point && doc.hasMask ? doc.mask[point.y * doc.width + point.x] : undefined;
  const maskLabel = maskValue
    ? (maskClasses.find((entry) => entry.maskIndex === maskValue)?.name ?? `Class ${maskValue}`)
    : 'Unlabeled';

  return (
    <Box
      component="section"
      aria-label="Frame objects"
      data-testid="object-list"
      sx={{
        width: { xs: '100%', sm: 264 },
        maxHeight: { xs: '60%', sm: 'none' },
        overflowY: 'auto',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        borderLeft: 1,
        borderColor: 'divider',
        minHeight: 0
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', px: 1.5, py: 0.5 }}>
        <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
          Objects ({doc.boxes.length})
        </Typography>
        <IconButton ref={closeButton} size="small" aria-label="close objects" onClick={onClose}>
          <Close fontSize="small" />
        </IconButton>
      </Stack>
      {doc.boxes.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', px: 1.5 }}>
          No boxes on this frame.
        </Typography>
      ) : (
        <List dense sx={{ overflowY: 'auto', flexGrow: 1, minHeight: 48, py: 0 }}>
          {doc.boxes.map((box, index) => {
            const jobClass = classOf.get(box.classKey);
            const [, , w, h] = box.bbox;
            const origin =
              box.source === 'model'
                ? `model${box.score !== undefined ? ` ${Math.round(box.score * 100)}%` : ''}`
                : box.source === 'import'
                  ? 'imported'
                  : 'drawn';
            return (
              <ListItem key={box.id} disablePadding>
                <ListItemButton
                  component="button"
                  type="button"
                  aria-label={`Select ${jobClass?.name ?? box.classKey}, box ${index + 1}`}
                  aria-pressed={box.id === doc.selectedId}
                  selected={box.id === doc.selectedId}
                  onClick={() => doc.select(box.id === doc.selectedId ? null : box.id)}
                  sx={{ pr: 0.5 }}
                >
                  <Box
                    component="span"
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      mr: 1,
                      flexShrink: 0,
                      bgcolor: jobClass ? colorOf(jobClass) : 'text.disabled'
                    }}
                  />
                  <ListItemText
                    primary={jobClass?.name ?? box.classKey}
                    secondary={`${Math.round(w)}×${Math.round(h)} · ${origin}`}
                    slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
                  />
                </ListItemButton>
                {!readOnly && (
                  <Tooltip title="Delete (Del)">
                    <IconButton
                      size="small"
                      aria-label={`delete ${jobClass?.name ?? box.classKey}, box ${index + 1}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        doc.deleteBox(box.id);
                        closeButton.current?.focus();
                      }}
                    >
                      <DeleteOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </ListItem>
            );
          })}
        </List>
      )}
      {!readOnly && <BoxCoordinates doc={doc} classes={classes} selected={selected} />}
      {maskClasses.length > 0 && (
        <Box sx={{ px: 1.5, pb: 1 }}>
          <Disclosure label="Mask controls">
            <Stack spacing={2} sx={{ pb: 1 }}>
              <PointCoordinates
                title="Read one mask point"
                width={doc.width}
                height={doc.height}
                action="Read mask point"
                onPoint={(x, y) => setSample({ document: doc, x: Math.floor(x), y: Math.floor(y) })}
              >
                <Typography variant="caption" role="status">
                  {point ? `(${point.x}, ${point.y}): ${maskLabel}` : doc.hasMask ? 'Mask present' : 'No mask painted'}
                </Typography>
              </PointCoordinates>
              {!readOnly && (
                <PointCoordinates
                  title="Edit one mask point"
                  width={doc.width}
                  height={doc.height}
                  action="Apply mask edit"
                  onPoint={(x, y, data) => {
                    const value = Number(data.get('mask'));
                    if (!maskClasses.some((entry) => entry.maskIndex === value) && value !== 0) return;
                    doc.beginStroke(value);
                    doc.strokeTo(x, y, brushRadius);
                    doc.endStroke();
                  }}
                >
                  <TextField
                    select
                    size="small"
                    label="Mask action"
                    name="mask"
                    defaultValue={maskClasses[0].maskIndex}
                  >
                    {maskClasses.map((entry) => (
                      <MenuItem key={entry.key} value={entry.maskIndex}>
                        Paint {entry.name}
                      </MenuItem>
                    ))}
                    <MenuItem value={0}>Erase</MenuItem>
                  </TextField>
                </PointCoordinates>
              )}
            </Stack>
          </Disclosure>
        </Box>
      )}
      {!readOnly && segmentControls}
    </Box>
  );
};

export default ObjectList;
