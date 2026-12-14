import type { ReactNode } from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import { Check, ContentCopy } from '@mui/icons-material';

import { useCopyFeedback } from './useCopyFeedback';

/**
 * A table that scrolls sideways when it is wider than its place, with a button that copies it as cells for a
 * spreadsheet. Like a code block's button it shows on hover and on focus (always, where there is no hover), and leaves the table selectable when clipboard access fails.
 */
export function TableBlock({ text, children }: { text: string; children: ReactNode }) {
  const { copied, copying, onCopy } = useCopyFeedback(text);
  return (
    <Box
      sx={{
        position: 'relative',
        my: 1.5,
        '& .table-copy': { opacity: 0, transition: 'opacity 120ms' },
        '&:hover .table-copy, & .table-copy:focus-visible, & .table-copy[data-copied="true"]': { opacity: 1 },
        '@media (hover: none)': { '& .table-copy': { opacity: 1 } }
      }}
    >
      <Box sx={{ overflowX: 'auto' }}>{children}</Box>
      <Tooltip title={copied ? 'Copied' : 'Copy table'}>
        <IconButton
          className="table-copy"
          data-copied={copied}
          size="small"
          aria-label={copied ? 'Copied' : 'Copy table'}
          aria-disabled={copying}
          onClick={() => {
            if (!copying) void onCopy();
          }}
          sx={{
            position: 'absolute',
            top: -4,
            right: 4,
            bgcolor: 'background.paper',
            '&:hover': { bgcolor: 'background.paper' }
          }}
        >
          {copied ? <Check fontSize="inherit" color="success" /> : <ContentCopy fontSize="inherit" />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}
