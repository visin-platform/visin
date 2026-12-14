import { ButtonBase, TableCell, Typography, type TableCellProps } from '@mui/material';
import { ArrowUpward as ArrowUpwardIcon, ArrowDownward as ArrowDownwardIcon } from '@mui/icons-material';

interface SortableTableCellProps<Column extends string> {
  column: Column;
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  sortColumn: string;
  sortDirection: 'asc' | 'desc';
  onSort: (column: Column) => void;
  sx?: TableCellProps['sx'];
}

const SortableTableCell = <Column extends string>({
  column,
  children,
  align = 'left',
  sortColumn,
  sortDirection,
  onSort,
  sx
}: SortableTableCellProps<Column>) => (
  <TableCell
    component="th"
    scope="col"
    align={align}
    sx={sx}
    sortDirection={sortColumn === column ? sortDirection : false}
  >
    <ButtonBase
      sx={{
        display: 'flex',
        width: '100%',
        '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 2 },
        textAlign: 'inherit',
        alignItems: 'center',
        justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
        cursor: 'pointer',
        '&:hover': { bgcolor: 'action.hover' }
      }}
      onClick={() => onSort(column)}
    >
      <Typography component="span" variant="body2" sx={{ fontWeight: 600, mr: 0.5 }}>
        {children}
      </Typography>
      {sortColumn === column &&
        (sortDirection === 'asc' ? (
          <ArrowUpwardIcon sx={{ fontSize: 16 }} />
        ) : (
          <ArrowDownwardIcon sx={{ fontSize: 16 }} />
        ))}
    </ButtonBase>
  </TableCell>
);

export default SortableTableCell;
