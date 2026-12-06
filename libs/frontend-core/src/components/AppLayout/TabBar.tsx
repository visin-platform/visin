import { Box, useTheme } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { useLocation } from 'react-router-dom';
import { chrome } from '../../theme';
import { NavButton } from './NavButton';
import { AppLayoutCenterTab, AppLayoutNavGroup } from './types';

/** Tabs a phone's bar holds, More included: five is as many as carry a label at 360px. */
const PHONE_TABS = 5;

/** The groups that get a tab of their own, and those left for More. More is one of the tabs, and so is a centre tab. */
export function splitTabs(navGroups: AppLayoutNavGroup[], hasCenterTab: boolean) {
  const slots = PHONE_TABS - 1 - (hasCenterTab ? 1 : 0);
  return { shown: navGroups.slice(0, slots), overflow: navGroups.slice(slots) };
}

interface TabBarProps {
  navGroups: AppLayoutNavGroup[];
  activeGroup?: AppLayoutNavGroup;
  centerTab?: AppLayoutCenterTab;
  moreOpen: boolean;
  onMore: () => void;
}

/** The phone's bar: the groups that fit, the centre tab in the middle of them, and More last with the rest. */
export function TabBar({ navGroups, activeGroup, centerTab, moreOpen, onMore }: TabBarProps) {
  const theme = useTheme();
  const { pathname } = useLocation();
  const { shown, overflow } = splitTabs(navGroups, Boolean(centerTab));
  const centerAt = Math.ceil(shown.length / 2);
  const centerActive =
    centerTab && (centerTab.active ?? (pathname === centerTab.path || pathname.startsWith(`${centerTab.path}/`)));
  const groupEntry = (group: AppLayoutNavGroup) => (
    <NavButton
      key={group.label}
      label={group.label}
      icon={group.icon}
      target={group.items[0]}
      active={group === activeGroup}
      current={group === activeGroup}
      mobile
    />
  );

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: theme.zIndex.appBar,
        display: 'flex',
        px: 0.5,
        pt: 0.75,
        pb: 'calc(6px + env(safe-area-inset-bottom))',
        ...chrome.surface,
        color: chrome.inkMuted,
        borderTop: `1px solid ${chrome.edge}`
      }}
    >
      {shown.slice(0, centerAt).map(groupEntry)}
      {centerTab && (
        <NavButton
          label={centerTab.label}
          icon={centerTab.icon}
          target={{ text: centerTab.label, icon: centerTab.icon, path: centerTab.path }}
          active={Boolean(centerActive)}
          current={Boolean(centerActive)}
          badge={centerTab.badge}
          ariaLabel={centerTab.ariaLabel}
          mobile
        />
      )}
      {shown.slice(centerAt).map(groupEntry)}
      <NavButton
        label="More"
        // Three lines: what a menu looks like, and the tab holds the account, the extra places and the settings.
        icon={<MenuIcon />}
        active={moreOpen || overflow.some((group) => group === activeGroup)}
        current={false}
        expanded={moreOpen}
        onClick={onMore}
        mobile
      />
    </Box>
  );
}
