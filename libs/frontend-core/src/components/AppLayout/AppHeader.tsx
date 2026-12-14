import { ReactNode, useState } from 'react';
import { Box, Button, Menu, Typography, useTheme } from '@mui/material';
import { ChevronLeft, ExpandMore } from '@mui/icons-material';
import { chrome, livePalette, surface } from '../../theme';
import { linkProps } from './navLinks';
import { AppLayoutNavGroup, AppLayoutNavItem } from './types';

const APP_BAR_HEIGHT = 56;

interface AppHeaderProps {
  mobile: boolean;
  appName: string;
  activeItem?: AppLayoutNavItem;
  activeGroup?: AppLayoutNavGroup;
  /** The shown group, where it has sections to choose between. */
  sectionGroup: AppLayoutNavGroup | null;
  /** The way back from a page inside a section, named instead of the sections on a phone. */
  back: { target: AppLayoutNavItem; label: string } | null;
  isActive: (item: AppLayoutNavItem) => boolean;
  renderItem: (item: AppLayoutNavItem, onClose: () => void) => ReactNode;
  actions: ReactNode;
}

/** The bar above the page: the shown group's sections (a dropdown on a phone), then the actions. */
export function AppHeader({
  mobile,
  appName,
  activeItem,
  activeGroup,
  sectionGroup,
  back,
  isActive,
  renderItem,
  actions
}: AppHeaderProps) {
  const theme = useTheme();
  const palette = livePalette(theme);
  const [sectionAnchor, setSectionAnchor] = useState<HTMLElement | null>(null);
  const closeSections = () => setSectionAnchor(null);

  // What the app bar calls the page: its section, else its group, else the app.
  const barTitle = activeItem?.text ?? activeGroup?.label ?? appName;

  const appBarSx = {
    position: 'sticky',
    top: 0,
    zIndex: theme.zIndex.appBar,
    display: 'flex',
    alignItems: 'center',
    ...chrome.surface,
    color: chrome.ink,
    borderBottom: `1px solid ${chrome.edge}`,
    // Under a status bar the installed app draws into (viewport-fit=cover).
    pt: 'env(safe-area-inset-top)'
  } as const;

  const sectionMenu = sectionGroup && (
    <Menu
      anchorEl={sectionAnchor}
      open={Boolean(sectionAnchor)}
      onClose={closeSections}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{ paper: { sx: { minWidth: 220 } } }}
    >
      {sectionGroup.items.map((item) => renderItem(item, closeSections))}
    </Menu>
  );

  return mobile ? (
    <Box component="header" sx={{ ...appBarSx, minHeight: APP_BAR_HEIGHT, px: 1 }}>
      {back && activeGroup ? (
        <Box component="nav" aria-label={activeGroup.label} sx={{ minWidth: 0 }}>
          <Button
            {...linkProps(back.target)}
            startIcon={<ChevronLeft />}
            aria-label={`Back to ${back.label}`}
            sx={{
              fontWeight: 700,
              fontSize: '1.125rem',
              color: 'inherit',
              minWidth: 0,
              maxWidth: '100%',
              pl: 0.5,
              pr: 1.25,
              '&:hover': { bgcolor: surface.hover }
            }}
          >
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {back.label}
            </Box>
          </Button>
        </Box>
      ) : sectionGroup ? (
        <Box component="nav" aria-label={sectionGroup.label} sx={{ minWidth: 0 }}>
          <Button
            onClick={(event) => setSectionAnchor(event.currentTarget)}
            endIcon={<ExpandMore />}
            aria-haspopup="menu"
            aria-expanded={Boolean(sectionAnchor)}
            sx={{
              fontWeight: 700,
              fontSize: '1.125rem',
              color: 'inherit',
              minWidth: 0,
              maxWidth: '100%',
              px: 1.25,
              '&:hover': { bgcolor: surface.hover }
            }}
          >
            {/* A page of the group that is none of its sections is named by the group. */}
            <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {sectionGroup.items.find(isActive)?.text ?? sectionGroup.label}
            </Box>
          </Button>
          {sectionMenu}
        </Box>
      ) : (
        <Typography component="span" noWrap sx={{ fontWeight: 700, fontSize: '1.125rem', px: 1.25 }}>
          {barTitle}
        </Typography>
      )}
      {actions}
    </Box>
  ) : (
    <Box component="header" sx={{ ...appBarSx, minHeight: 64, gap: 3, px: { md: 5 } }}>
      {sectionGroup && (
        <Box
          component="nav"
          aria-label={sectionGroup.label}
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflowX: 'auto', minWidth: 0 }}
        >
          {sectionGroup.items.map((item) => {
            const active = isActive(item);
            return (
              <Button
                key={item.text}
                {...linkProps(item)}
                startIcon={item.icon}
                aria-current={active ? 'page' : undefined}
                sx={{
                  flexShrink: 0,
                  px: 1.75,
                  height: 36,
                  fontWeight: active ? 700 : 500,
                  color: active ? palette.primary.main : chrome.inkMuted,
                  bgcolor: active ? theme.alpha(palette.primary.main, 0.12) : 'transparent',
                  // Invisible until forced colours drop the tint: then it marks the current page.
                  outline: active ? '2px solid transparent' : 'none',
                  outlineOffset: -2,
                  '& .MuiButton-startIcon svg': { fontSize: 20 },
                  '&:hover': {
                    bgcolor: active ? theme.alpha(palette.primary.main, 0.18) : surface.hover,
                    color: active ? palette.primary.main : chrome.ink
                  }
                }}
              >
                {item.text}
              </Button>
            );
          })}
        </Box>
      )}
      {actions}
    </Box>
  );
}
