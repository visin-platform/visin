import { useId, type ReactNode } from 'react';
import { Box } from '@mui/material';
import { PageHeader, type PageHeaderProps } from './PageHeader';
import { Panel } from './Panel';
import { ResponsiveActions, type ResponsiveAction } from './ResponsiveActions';
import { SectionHeading } from './SectionHeading';

export interface PageProps extends PageHeaderProps {
  children: ReactNode;
  secondaryActions?: ResponsiveAction[];
}

export function Page({ children, secondaryActions, actions, ...header }: PageProps) {
  return (
    <Box>
      <PageHeader {...header} actions={secondaryActions ? <ResponsiveActions actions={secondaryActions} /> : actions} />
      {children}
    </Box>
  );
}

export interface PageSectionProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function PageSection({ title, action, children }: PageSectionProps) {
  const heading = useId();
  return (
    <Box component="section" aria-labelledby={heading} sx={{ mb: 2 }}>
      <SectionHeading id={heading} action={action}>
        {title}
      </SectionHeading>
      <Panel>{children}</Panel>
    </Box>
  );
}
