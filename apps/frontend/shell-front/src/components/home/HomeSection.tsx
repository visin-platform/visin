import { QueryState } from '@visin/frontend-core';
import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Link, Skeleton, Typography } from '@mui/material';
import { panelSx } from './panel';

interface HomeSectionProps {
  id: string;
  title: string;
  /** Where the full list lives; left out where there is no such page. */
  seeAll?: { to: string; label: string };
  /** Something else to do with the whole group (clear it), where "See all" would be. */
  action?: ReactNode;
  children: ReactNode;
}

/**
 * A captioned group of rows, the way a phone's settings screens group theirs:
 * a small caption with "See all" beside it, then the rows in one panel.
 */
export function HomeSection({ id, title, seeAll, action, children }: HomeSectionProps) {
  return (
    <Box component="section" aria-labelledby={id} sx={{ minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, px: 0.5, mb: 1 }}>
        <Typography
          id={id}
          component="h2"
          sx={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'text.secondary'
          }}
        >
          {title}
        </Typography>
        {action}
        {seeAll && (
          <Link
            component={RouterLink}
            to={seeAll.to}
            aria-label={seeAll.label}
            underline="none"
            sx={{ fontSize: 14, fontWeight: 600 }}
          >
            See all
          </Link>
        )}
      </Box>
      <Box sx={panelSx}>{children}</Box>
    </Box>
  );
}

interface SectionBodyProps<T> {
  query: { data: unknown; error: unknown; refetch: () => unknown };
  items: T[] | undefined;
  empty: string;
  error: string;
  children: (item: T) => ReactNode;
}

/**
 * Rows, or what stands in for them. Skeletons show on the first load only: a
 * refetch keeps the rows already on screen rather than flashing placeholders.
 */
export function SectionBody<T>({ query, items, empty, error, children }: SectionBodyProps<T>) {
  const quiet = (text: string, retry?: boolean) => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: 2, py: 2.25 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {text}
      </Typography>
      {retry && (
        <Button size="small" onClick={() => void query.refetch()}>
          Retry
        </Button>
      )}
    </Box>
  );
  return (
    <QueryState
      // The rows stand for the query: none yet is still loading, unless the query failed.
      query={{ data: query.data === undefined ? undefined : (items ?? []), error: query.error }}
      loading={
        <Box role="status" aria-label="Loading">
          {[0, 1, 2].map((row) => (
            <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, minHeight: 64 }}>
              <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: '12px' }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="60%" />
                <Skeleton width="35%" />
              </Box>
            </Box>
          ))}
        </Box>
      }
      errorText={error}
      renderError={() => quiet(error, true)}
      empty={quiet(empty)}
    >
      {(rows) => <>{rows.map(children)}</>}
    </QueryState>
  );
}
