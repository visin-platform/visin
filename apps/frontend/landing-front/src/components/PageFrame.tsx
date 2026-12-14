import { SkipLink } from '@visin/frontend-core';
import type { ReactNode } from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { useConfig } from '../config/ConfigProvider';
import { theme } from '../config/theme';
import Nav from './Nav';
import Footer from './Footer';

interface PageFrameProps {
  children: ReactNode;
}

/** What the landing page and the docs share: the theme, the skip link, the nav and the footer. */
export default function PageFrame({ children }: PageFrameProps) {
  const config = useConfig();
  const appUrl = config.SHELL_FRONT_URL || '#';

  return (
    // Light only, and not remembered: the page has no switch, and must not
    // pick up the app's stored choice (`visin-mode`) on a shared origin.
    <ThemeProvider theme={theme} defaultMode="light" storageManager={null}>
      <CssBaseline enableColorScheme />
      <SkipLink targetId="main" />

      <Nav appUrl={appUrl} />

      <Box component="main" id="main" tabIndex={-1}>
        {children}
      </Box>

      <Footer appUrl={appUrl} />
    </ThemeProvider>
  );
}
