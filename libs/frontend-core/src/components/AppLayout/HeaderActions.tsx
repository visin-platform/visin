import { ReactNode, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  ButtonBase,
  IconButton,
  Link as MuiLink,
  Menu,
  Typography,
  useColorScheme,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { Add, DarkModeOutlined, ExpandMore, LightModeOutlined, Search } from '@mui/icons-material';
import { chrome, surface } from '../../theme';
import { userInitial } from './AccountMenu';
import { SHORTCUT } from './SearchDialog';
import { AppLayoutNavItem, AppLayoutSiteLink, AppLayoutUser } from './types';

interface HeaderActionsProps {
  mobile: boolean;
  isAuthenticated: boolean;
  authPending: boolean;
  user?: AppLayoutUser | null;
  /** Left out, there is no search. */
  onOpenSearch?: () => void;
  searchPlaceholder: string;
  siteLinks: AppLayoutSiteLink[];
  /** The app's own buttons. */
  appActions?: ReactNode;
  createItems: AppLayoutNavItem[];
  renderItem: (item: AppLayoutNavItem, onClose: () => void) => ReactNode;
  onLogin?: () => void;
  onSignup?: () => void;
  accountOpen: boolean;
  onOpenAccount: (anchor: HTMLElement) => void;
}

/** Who the viewer is and what they can do, at the end of the bar: the rail is for places. */
export function HeaderActions({
  mobile,
  isAuthenticated,
  authPending,
  user,
  onOpenSearch,
  searchPlaceholder,
  siteLinks,
  appActions,
  createItems,
  renderItem,
  onLogin,
  onSignup,
  accountOpen,
  onOpenAccount
}: HeaderActionsProps) {
  const theme = useTheme();
  const { mode, systemMode, setMode } = useColorScheme();
  // What is showing, whether chosen or the device's: the switch flips that, so it always does something visible.
  const dark = (mode && mode !== 'system' ? mode : systemMode) === 'dark';
  const [createAnchor, setCreateAnchor] = useState<HTMLElement | null>(null);
  const closeCreate = () => setCreateAnchor(null);
  const wideSearch = useMediaQuery(theme.breakpoints.up('lg')) && !mobile;

  const avatarButton = (
    <IconButton
      onClick={(event) => onOpenAccount(event.currentTarget)}
      aria-label="Account"
      aria-haspopup="menu"
      aria-expanded={accountOpen}
      sx={{ p: 0.5 }}
    >
      <Avatar src={user?.picture} alt="" sx={{ width: 32, height: 32, fontSize: '0.9rem', bgcolor: 'secondary.main' }}>
        {userInitial(user)}
      </Avatar>
    </IconButton>
  );

  const createMenu = !mobile && isAuthenticated && createItems.length > 0 && (
    <>
      <Button
        variant="contained"
        size="small"
        startIcon={<Add />}
        endIcon={<ExpandMore />}
        onClick={(event) => setCreateAnchor(event.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={Boolean(createAnchor)}
        sx={{ flexShrink: 0, height: 36 }}
      >
        New
      </Button>
      <Menu
        anchorEl={createAnchor}
        open={Boolean(createAnchor)}
        onClose={closeCreate}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 0.5, minWidth: 220 } }, list: { 'aria-label': 'New' } }}
      >
        {createItems.map((item) => renderItem(item, closeCreate))}
      </Menu>
    </>
  );

  const searchTrigger =
    onOpenSearch &&
    (wideSearch ? (
      <ButtonBase
        onClick={onOpenSearch}
        aria-label="Search"
        aria-keyshortcuts="Control+K Meta+K"
        sx={{
          width: 280,
          height: 38,
          px: 1.5,
          gap: 1,
          flexShrink: 0,
          justifyContent: 'flex-start',
          borderRadius: 999,
          border: `1px solid ${chrome.edge}`,
          color: chrome.inkMuted,
          '&:hover': { bgcolor: surface.hover, color: chrome.ink }
        }}
      >
        <Search fontSize="small" />
        <Typography variant="body2" sx={{ flex: 1, textAlign: 'left', color: 'inherit' }}>
          {searchPlaceholder}
        </Typography>
        <Typography variant="caption" aria-hidden sx={{ color: 'inherit' }}>
          {SHORTCUT}
        </Typography>
      </ButtonBase>
    ) : (
      <IconButton
        onClick={onOpenSearch}
        aria-label="Search"
        // 44px on a phone, where it is thumbed rather than pointed at.
        sx={{ color: chrome.inkMuted, ...(mobile && { width: 44, height: 44 }) }}
      >
        <Search />
      </IconButton>
    ));

  // Out of the app, for anyone: a desktop bar has room for them, a phone's does not.
  const siteLinkButtons =
    !mobile &&
    siteLinks.map((link) =>
      link.icon ? (
        <IconButton
          key={link.href}
          component="a"
          href={link.href}
          {...(link.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          aria-label={link.text}
          title={link.text}
          sx={{ color: chrome.inkMuted, '&:hover': { color: chrome.ink } }}
        >
          {link.icon}
        </IconButton>
      ) : (
        <MuiLink
          key={link.href}
          href={link.href}
          {...(link.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          underline="none"
          sx={{ flexShrink: 0, fontWeight: 500, color: chrome.inkMuted, '&:hover': { color: chrome.ink } }}
        >
          {link.text}
        </MuiLink>
      )
    );

  const visitorActions = !isAuthenticated && (
    <>
      <Button onClick={onLogin} size="small" sx={{ flexShrink: 0, height: mobile ? 44 : 36, color: chrome.ink }}>
        Sign in
      </Button>
      {onSignup && (
        <Button onClick={onSignup} variant="contained" size="small" sx={{ flexShrink: 0, height: mobile ? 44 : 36 }}>
          Sign up
        </Button>
      )}
    </>
  );

  // Light or dark, in the bar rather than a menu: a visitor has no account menu, and the page they are reading is
  // the one they want to change. It shows the one a click gives (a sun while dark) and always sets a choice; "Auto"
  // is still there, in Account's appearance settings, for whoever wants the device to decide.
  const themeButton = (
    <IconButton
      onClick={() => setMode(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      sx={{ color: chrome.inkMuted, '&:hover': { color: chrome.ink } }}
    >
      {dark ? <LightModeOutlined /> : <DarkModeOutlined />}
    </IconButton>
  );

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: mobile ? 0.5 : 1.5, flexShrink: 0, ml: 'auto' }}>
      {searchTrigger}
      {siteLinkButtons}
      {appActions}
      {/* On a phone these live in the More sheet: the bar keeps room for the page's name. */}
      {!mobile && themeButton}
      {!authPending && visitorActions}
      {!authPending && createMenu}
      {!authPending && !mobile && isAuthenticated && avatarButton}
    </Box>
  );
}
