import { Disclosure, TableRegion } from '@visin/frontend-core';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

interface EpochDataProps {
  title: string;
  /** The x values: epochs, or whatever `axisLabel` names. */
  epochs: readonly (number | string)[];
  axisLabel?: string;
  series: ReadonlyArray<{ label: string; data: readonly (number | null)[] }>;
}

export function EpochData({ title, epochs, axisLabel = 'Epoch', series }: EpochDataProps) {
  return (
    <Disclosure label={`View data for ${title}`}>
      <TableRegion label={`${title} data`} maxHeight="24rem">
        <Table size="small" aria-label={title}>
          <TableHead>
            <TableRow>
              <TableCell component="th" scope="col">
                {axisLabel}
              </TableCell>
              {series.map((line, slot) => (
                <TableCell key={slot} scope="col" align="right">
                  {line.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {epochs.map((epoch, index) => (
              <TableRow key={epoch}>
                <TableCell component="th" scope="row">
                  {epoch}
                </TableCell>
                {series.map((line, slot) => (
                  <TableCell key={slot} align="right">
                    {line.data[index] ?? 'Not reported'}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableRegion>
    </Disclosure>
  );
}
