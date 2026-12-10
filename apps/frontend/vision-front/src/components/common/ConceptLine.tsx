import React from 'react';
import { Typography } from '@mui/material';
import { CONCEPTS, type Concept } from '../../utils/concepts';

/** The one-line definition of a part of Visin, shown where a tab of it is empty. */
const ConceptLine: React.FC<{ concept: Concept }> = ({ concept }) => (
  <Typography variant="body2" sx={{ color: 'text.primary', mb: 1 }}>
    {CONCEPTS[concept]}
  </Typography>
);

export default ConceptLine;
