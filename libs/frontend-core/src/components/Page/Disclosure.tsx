import { useState, type ReactNode } from 'react';
import { Box } from '@mui/material';

export interface DisclosureProps {
  label: string;
  children: ReactNode;
}

/** A labeled disclosure that renders its contents when opened. */
export function Disclosure({ label, children }: DisclosureProps) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Box component="details" onToggle={(event) => setExpanded(event.currentTarget.open)} sx={{ mt: 1 }}>
      <Box component="summary" sx={{ cursor: 'pointer', py: 0.75 }}>
        {label}
      </Box>
      {expanded && children}
    </Box>
  );
}
