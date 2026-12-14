import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Box, CircularProgress } from '@mui/material';
import { PageHeader, SectionTabs } from '@visin/frontend-core';
import { AnalystSetup, AnalystUsagePanel } from '@visin/frontend-core/analyst';
import { useAnalystCapabilities, useChatConfigured } from '../../hooks/useAnalyst';
import { analystService } from '../../services/analystService';

const SUBTITLE = 'The assistant that answers questions about training results in chat.';

type View = 'setup' | 'usage';

/**
 * Account's Analyst section, for platform administrators: how it is set up, and what it has used and cost.
 *
 * The service checks the role on every call, so a visitor who types the address gets the explanation below
 * rather than a form. The view is in the address (`?view=usage`), so a link opens it, and going back works.
 */
const AnalystTab: React.FC = () => {
  const configured = useChatConfigured();
  const capabilities = useAnalystCapabilities();
  const [params, setParams] = useSearchParams();
  const view: View = params.get('view') === 'usage' ? 'usage' : 'setup';

  if (!configured) {
    return (
      <>
        <PageHeader subtitle={SUBTITLE} />
        <Alert severity="info">Chat is not set up for this deployment.</Alert>
      </>
    );
  }
  if (capabilities.isPending) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress aria-label="Loading" />
      </Box>
    );
  }
  if (capabilities.data?.canConfigure !== true) {
    return (
      <>
        <PageHeader subtitle={SUBTITLE} />
        <Alert severity={capabilities.isError ? 'warning' : 'info'}>
          {capabilities.isError
            ? 'Chat could not be reached, so these settings cannot be shown. Try again later.'
            : 'Only administrators can change the analyst settings.'}
        </Alert>
      </>
    );
  }

  return (
    <>
      <PageHeader subtitle={SUBTITLE} />
      <SectionTabs<View>
        label="Analyst"
        value={view}
        onChange={(next) => setParams(next === 'usage' ? { view: 'usage' } : {})}
        tabsSx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        sections={[
          { value: 'setup', label: 'Setup', content: <AnalystSetup service={analystService} /> },
          { value: 'usage', label: 'Usage and cost', content: <AnalystUsagePanel service={analystService} /> }
        ]}
      />
    </>
  );
};

export default AnalystTab;
