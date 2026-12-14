import type { FormEventHandler, HTMLAttributes, ReactNode, Ref } from 'react';
import {
  Box,
  InputAdornment,
  Pagination,
  Stack,
  TextField,
  type BoxProps,
  type PaginationProps,
  type TextFieldProps
} from '@mui/material';
import { Search } from '@mui/icons-material';

export interface SearchFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  sx?: TextFieldProps['sx'];
}

export function SearchField({ label, placeholder, value, onChange, sx }: SearchFieldProps) {
  return (
    <TextField
      size="small"
      type="search"
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search fontSize="small" />
            </InputAdornment>
          )
        }
      }}
      sx={sx}
    />
  );
}

export interface FilterBarProps {
  children: ReactNode;
  label: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
}

export function FilterBar({ children, label, onSubmit }: FilterBarProps) {
  const component = onSubmit ? 'form' : 'div';
  return (
    <Stack
      component={component}
      role="search"
      aria-label={label}
      onSubmit={onSubmit}
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      useFlexGap
      sx={{ mb: 2.5, flexWrap: 'wrap', alignItems: { sm: 'center' } }}
    >
      {children}
    </Stack>
  );
}

export interface ResultsPaginationProps extends PaginationProps {
  label: string;
}

export function ResultsPagination({ label, ...props }: ResultsPaginationProps) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
      <Pagination {...props} aria-label={label} />
    </Box>
  );
}

export interface ScrollRegionProps extends Omit<HTMLAttributes<HTMLElement>, 'aria-label' | 'role' | 'tabIndex'> {
  label: string;
  children: ReactNode;
  maxHeight?: string;
  component?: 'div' | 'pre';
  ref?: Ref<HTMLElement>;
  sx?: BoxProps['sx'];
}

export function ScrollRegion({ label, children, maxHeight, component = 'div', sx = [], ...props }: ScrollRegionProps) {
  return (
    <Box
      {...props}
      component={component}
      tabIndex={0}
      role="region"
      aria-label={label}
      sx={[{ maxHeight, overflow: 'auto' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {children}
    </Box>
  );
}

export type TableRegionProps = Pick<ScrollRegionProps, 'label' | 'children' | 'maxHeight'>;

export function TableRegion({ label, children, maxHeight }: TableRegionProps) {
  return (
    <ScrollRegion label={label} maxHeight={maxHeight}>
      {children}
    </ScrollRegion>
  );
}
