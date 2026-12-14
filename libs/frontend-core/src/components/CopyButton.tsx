import { IconButton, Tooltip, type IconButtonProps } from '@mui/material';
import { ContentCopy } from '@mui/icons-material';
import { useCopyText } from '../hooks/useCopyText';

export interface CopyButtonProps {
  text: string;
  label: string;
  sx?: IconButtonProps['sx'];
}

export function CopyButton({ text, label, sx }: CopyButtonProps) {
  const { copy, copying } = useCopyText();
  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        aria-disabled={copying}
        size="small"
        sx={sx}
        onClick={() => {
          if (!copying) void copy(text);
        }}
      >
        <ContentCopy fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
