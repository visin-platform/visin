import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { CopyButton } from '@visin/frontend-core';

interface CodeSnippetProps {
  code: string;
  /** what the copy button copies, for its accessible name */
  label: string;
}

/** A block of code to paste somewhere else, with a copy button. */
const CodeSnippet: React.FC<CodeSnippetProps> = ({ code, label }) => {
  return (
    <Paper variant="outlined" sx={{ position: 'relative', bgcolor: 'background.default', borderRadius: 2 }}>
      <Box sx={{ overflowX: 'auto', p: 2, pr: 6 }}>
        <Typography component="pre" variant="body2" sx={{ fontFamily: 'monospace', m: 0, whiteSpace: 'pre' }}>
          {code}
        </Typography>
      </Box>
      <CopyButton text={code} label={`Copy ${label}`} sx={{ position: 'absolute', top: 8, right: 8 }} />
    </Paper>
  );
};

export default CodeSnippet;
