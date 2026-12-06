import { Box, ButtonBase, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { chrome, livePalette } from '../../theme';
import { NavButton } from './NavButton';
import { AppLayoutNavGroup } from './types';

const RAIL_WIDTH = 88;

interface NavRailProps {
  navGroups: AppLayoutNavGroup[];
  activeGroup?: AppLayoutNavGroup;
  homePath?: string;
}

/** The groups, beside the content on anything wider than a phone. */
export function NavRail({ navGroups, activeGroup, homePath }: NavRailProps) {
  const palette = livePalette(useTheme());

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        width: RAIL_WIDTH,
        flexShrink: 0,
        // Stays on screen while the page scrolls; flex-start, or the row
        // stretches it to the page's height and there is nothing to stick.
        position: 'sticky',
        top: 0,
        alignSelf: 'flex-start',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        px: 0.5,
        py: 2,
        overflowY: 'auto',
        ...chrome.surface,
        color: chrome.ink,
        borderRight: `1px solid ${chrome.edge}`
      }}
    >
      {homePath ? (
        <ButtonBase
          component={Link}
          to={homePath}
          aria-label="Visin home"
          disableRipple
          sx={{
            alignSelf: 'center',
            mb: 2,
            p: 0.5,
            borderRadius: '10px',
            '&.Mui-focusVisible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: 1 }
          }}
        >
          <Box component="img" src="/logo.svg" alt="Visin" sx={{ display: 'block', width: 32, height: 32 }} />
        </ButtonBase>
      ) : (
        <Box component="img" src="/logo.svg" alt="Visin" sx={{ width: 32, height: 32, mx: 'auto', mb: 2.5, mt: 0.5 }} />
      )}
      {navGroups.map((group) => (
        <NavButton
          key={group.label}
          label={group.label}
          icon={group.icon}
          target={group.items[0]}
          active={group === activeGroup}
          current={group === activeGroup}
          mobile={false}
        />
      ))}
    </Box>
  );
}
