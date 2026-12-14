import { Box, IconButton, Tooltip } from '@mui/material';
import { Check, ContentCopy } from '@mui/icons-material';

import { useCopyFeedback } from './useCopyFeedback';
import { ScrollRegion } from '../Collection';

/**
 * A fenced code block with a copy button, which is what a reader wants from a LaTeX snippet or a command. The button
 * shows on hover and on focus (always, where there is no hover), and leaves the text selectable when clipboard access fails.
 */
export function CodeBlock({ text }: { text: string }) {
  const { copied, copying, onCopy } = useCopyFeedback(text);
  return (
    <Box
      sx={{
        position: 'relative',
        my: 1.5,
        '& .code-copy': { opacity: 0, transition: 'opacity 120ms' },
        '&:hover .code-copy, & .code-copy:focus-visible, & .code-copy[data-copied="true"]': { opacity: 1 },
        '@media (hover: none)': { '& .code-copy': { opacity: 1 } }
      }}
    >
      <ScrollRegion
        component="pre"
        label="Code example"
        sx={{
          m: 0,
          p: 1.5,
          pr: 5,
          overflowX: 'auto',
          borderRadius: 1,
          bgcolor: 'action.hover',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: '0.875rem',
          lineHeight: 1.5
        }}
      >
        <code>{text}</code>
      </ScrollRegion>
      <Tooltip title={copied ? 'Copied' : 'Copy code'}>
        <IconButton
          className="code-copy"
          data-copied={copied}
          size="small"
          aria-label={copied ? 'Copied' : 'Copy code'}
          aria-disabled={copying}
          onClick={() => {
            if (!copying) void onCopy();
          }}
          sx={{
            position: 'absolute',
            top: 4,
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
