import { useId, type FormEvent, type ReactNode, type Ref } from 'react';
import { Box, Button, Stack, TextField } from '@mui/material';

interface PointCoordinatesProps {
  title: string;
  width: number;
  height: number;
  action: string;
  busy?: boolean;
  actionRef?: Ref<HTMLButtonElement>;
  children?: ReactNode;
  onPoint: (x: number, y: number, data: FormData) => void;
}

export function PointCoordinates({
  title,
  width,
  height,
  action,
  busy = false,
  actionRef,
  children,
  onPoint
}: PointCoordinatesProps) {
  const titleId = useId();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const x = Number(data.get('x'));
    const y = Number(data.get('y'));
    if (Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < width && y < height) {
      onPoint(x + 0.5, y + 0.5, data);
    }
  };

  return (
    <Stack component="form" aria-labelledby={titleId} spacing={1} onSubmit={submit}>
      <Box id={titleId} sx={{ typography: 'subtitle2' }}>
        {title}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
        <TextField
          name="x"
          label="Point X (px)"
          type="number"
          defaultValue={0}
          required
          size="small"
          slotProps={{ htmlInput: { min: 0, max: width - 1, step: 1 } }}
        />
        <TextField
          name="y"
          label="Point Y (px)"
          type="number"
          defaultValue={0}
          required
          size="small"
          slotProps={{ htmlInput: { min: 0, max: height - 1, step: 1 } }}
        />
      </Box>
      {children}
      <Button ref={actionRef} type="submit" aria-disabled={busy || undefined}>
        {action}
      </Button>
    </Stack>
  );
}
