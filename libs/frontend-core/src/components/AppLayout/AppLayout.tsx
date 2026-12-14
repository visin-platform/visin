import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Box, CssBaseline, ListItemIcon, ListItemText, MenuItem, Typography, useTheme } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { pageBackground } from '../../theme';
import {
  FAB_CLEARANCE_VAR,
  TAB_BAR_HEIGHT,
  useCompactLayout,
  useKeyboardAwareHeight,
  visuallyHidden
} from '../Page/layout';
import { AppLayoutNavItem, AppLayoutNavGroup, AppLayoutProps } from './types';
import { ownsPath, linkProps } from './navLinks';
import AccountMenu from './AccountMenu';
import { MoreSheet } from './MoreSheet';
import { publishBarBack } from './barBack';
import { SkipLink } from './SkipLink';
import { SearchDialog } from './SearchDialog';
import { AppHeader } from './AppHeader';
import { HeaderActions } from './HeaderActions';
import { NavRail } from './NavRail';
import { TabBar, splitTabs } from './TabBar';

export type {
  AppLayoutProps,
  AppLayoutCenterTab,
  AppLayoutNavGroup,
  AppLayoutNavItem,
  AppLayoutInternalNavItem,
  AppLayoutExternalNavItem,
  AppLayoutRecent,
  AppLayoutSiteLink,
  AppLayoutUser
} from './types';

/** The page's gutters, by breakpoint. */
const GUTTER = { xs: 2, sm: 3, md: 5 };

/**
 * The navigation behind every Visin front. Groups sit in a rail beside the
 * content, or in a tab bar under it on phones where it stays in reach of a
 * thumb; the shown group's sections sit in a bar above the content, or in a
 * dropdown on phones. The rail is for places; who you are and what you can do
 * sit at the end of that bar: search, Sign in / Sign up for a visitor, and for
 * a member a New menu and the account menu, the only place account actions live. The appearance
 * button (light or dark) is there for everyone, signed in or not.
 *
 * A phone's bar is crowded by that list, so it keeps only search (and Sign in for a visitor); the rest moves under
 * the tab bar's last tab, More. Five tabs at most: the groups that fit, the app's own `centerTab` between them where
 * a thumb rests, and More. On a page inside a section (a project, a training) the bar names the way back instead of
 * a dropdown of sections.
 *
 * Every entry carries a visible label. The sidebar this replaced hid its menu
 * behind a burger button on phones, and collapsed on desktop to an icon rail
 * that relied on the reader recognising the icons.
 */
export function AppLayout({
  children,
  appName,
  navGroups,
  accountItems = [],
  menuItems = accountItems,
  user,
  onLogout,
  maxContentWidth = 800,
  isAuthenticated = true,
  onLogin,
  authPending = false,
  showPageHeader = true,
  homePath,
  onSearch,
  searchPlaceholder = 'Search…',
  recent = [],
  onSignup,
  createItems = [],
  siteLinks = [],
  headerActions: appActions,
  sidePanel,
  centerTab,
  flush = false,
  immersive = false
}: AppLayoutProps) {
  const mainId = useId();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    const main = mainRef.current;
    // A page that already placed focus inside main (a field's `autoFocus`, which runs before this effect) keeps it.
    const active = main?.ownerDocument.activeElement;
    if (main && active && active !== main && main.contains(active)) return;
    main?.focus({ preventScroll: true });
  }, [pathname]);
  const theme = useTheme();
  // Below `md` the compact layout — app bar, tab bar, section dropdown,
  // bottom-sheet account — gets the full width; from 600 to 900 there is room
  // for the rail but not the rail *and* a readable content column.
  const mobile = useCompactLayout();
  // A conversation owns the screen, sized to what the keyboard leaves; a list between the bars only fills them.
  const takesScreen = mobile && immersive;
  const fills = mobile && (flush || immersive);
  const screenHeight = useKeyboardAwareHeight(takesScreen);

  const [moreOpen, setMoreOpen] = useState(false);
  // Whatever moved the page (a link in it, the back button) or the layout (a rotated tablet) closes More.
  useEffect(() => setMoreOpen(false), [pathname, mobile]);
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeAccount = () => setAccountAnchor(null);

  // Ctrl/Cmd+K opens search from anywhere on the page.
  useEffect(() => {
    if (!onSearch) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSearch]);

  const allItems = [...navGroups.flatMap((group) => group.items), ...accountItems];

  // An exact match always wins; a prefix match only counts if no other item is
  // an exact match for the current path (avoids '/jobs' lighting up while on
  // '/jobs/new'). External items are never active — they belong to a different
  // app.
  const isActive = (item: AppLayoutNavItem) =>
    item.path !== undefined &&
    (pathname === item.path ||
      (pathname.startsWith(item.path + '/') &&
        !allItems.some((other) => other.path !== item.path && other.path === pathname)));

  const activeItem = allItems.find(isActive);

  const accountGroup: AppLayoutNavGroup = { label: 'Account', icon: null, items: accountItems };
  const activeGroup = [...navGroups, accountGroup].find(
    (group) => group.items.some(isActive) || (group.match ?? []).some((prefix) => ownsPath(prefix, pathname))
  );
  // A group of one has nothing to choose between.
  const sectionGroup = activeGroup && activeGroup.items.length > 1 ? activeGroup : null;

  const menuItem = (item: AppLayoutNavItem, onClose: () => void) => (
    <MenuItem key={item.text} {...linkProps(item)} selected={isActive(item)} onClick={onClose}>
      <ListItemIcon>{item.icon}</ListItemIcon>
      <ListItemText>{item.text}</ListItemText>
    </MenuItem>
  );

  const { overflow: overflowGroups } = splitTabs(navGroups, Boolean(centerTab));

  const accountMenu = (
    <AccountMenu
      anchor={accountAnchor}
      onClose={closeAccount}
      user={user}
      menuItems={menuItems}
      accountHome={accountItems[0]}
      renderItem={menuItem}
      onLogout={onLogout}
    />
  );

  // A page inside a section (a project, a training, a benchmark) is not one of the section's pages, so a dropdown of
  // them says nothing about where the person is; the way back to the list does. The section's first page is the
  // group's own: "Projects", not "All projects".
  const here = pathname.replace(/\/+$/, '') || '/';
  const inSection = activeItem?.path !== undefined && here !== activeItem.path ? activeItem : null;
  const backTarget =
    inSection ?? (!activeItem && activeGroup && activeGroup !== accountGroup ? activeGroup.items[0] : null);
  const backLabel = !backTarget
    ? ''
    : backTarget === activeGroup?.items[0]
      ? (activeGroup?.label ?? backTarget.text)
      : backTarget.text;

  // A page that offers the same way back (a breadcrumb) leaves it out, so the phone says it once.
  const barBackPath = mobile ? backTarget?.path : undefined;
  useLayoutEffect(() => {
    publishBarBack(barBackPath === undefined ? undefined : { path: barBackPath, label: backLabel });
    return () => publishBarBack(undefined);
  }, [barBackPath, backLabel]);

  const header = (
    <AppHeader
      mobile={mobile}
      appName={appName}
      activeItem={activeItem}
      activeGroup={activeGroup}
      sectionGroup={sectionGroup}
      back={backTarget ? { target: backTarget, label: backLabel } : null}
      isActive={isActive}
      renderItem={menuItem}
      actions={
        <HeaderActions
          mobile={mobile}
          isAuthenticated={isAuthenticated}
          authPending={authPending}
          user={user}
          onOpenSearch={onSearch ? () => setSearchOpen(true) : undefined}
          searchPlaceholder={searchPlaceholder}
          siteLinks={siteLinks}
          appActions={appActions}
          createItems={createItems}
          renderItem={menuItem}
          onLogin={onLogin}
          onSignup={onSignup}
          accountOpen={Boolean(accountAnchor)}
          onOpenAccount={setAccountAnchor}
        />
      }
    />
  );

  // Keep a heading in main when the phone bar carries the visible title.
  const pageHeader = showPageHeader && (
    // Just the title: each page says what it is for itself (PageHeader), where
    // an app-wide line here said the same generic thing on every page.
    <Typography
      variant="h4"
      component="h1"
      sx={mobile ? visuallyHidden : { fontSize: '1.75rem', lineHeight: 1.25, mb: 3 }}
    >
      {activeItem?.text || appName}
    </Typography>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        ...(fills ? { height: takesScreen ? screenHeight : '100dvh', overflow: 'hidden' } : { minHeight: '100vh' }),
        ...pageBackground
      }}
    >
      <CssBaseline />

      <SkipLink targetId={mainId} />

      {!mobile && <NavRail navGroups={navGroups} activeGroup={activeGroup} homePath={homePath} />}

      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', ...(fills && { minHeight: 0 }) }}>
        {!takesScreen && header}

        <Box
          component="main"
          ref={mainRef}
          id={mainId}
          tabIndex={-1}
          sx={{
            flexGrow: 1,
            // Gutters stay narrow for as long as the compact layout runs; 4 was
            // a desktop margin applied to a tablet's much shorter line. A list or
            // a thread between the bars has none: the height is theirs to fill.
            px: fills ? 0 : GUTTER,
            pt: takesScreen ? 'env(safe-area-inset-top)' : fills ? 0 : GUTTER,
            // Clear of the fixed tab bar (and of a page's floating button). On the
            // padding rather than a spacer, since the workbench sizes its frame to
            // what main's padding leaves. Each side on its own: a responsive `p`
            // beside it is written into media queries that come later and win,
            // which left the end of every phone page under the tab bar.
            pb: takesScreen
              ? 'env(safe-area-inset-bottom)'
              : fills
                ? `calc(${TAB_BAR_HEIGHT}px + env(safe-area-inset-bottom))`
                : mobile
                  ? `calc(${TAB_BAR_HEIGHT}px + ${theme.spacing(2)} + env(safe-area-inset-bottom) + var(${FAB_CLEARANCE_VAR}, 0px))`
                  : GUTTER,
            // With no app bar above it, a conversation keeps clear of the notch and the status bar the installed app
            // draws under (viewport-fit=cover) itself.
            ...(takesScreen && { pl: 'env(safe-area-inset-left)', pr: 'env(safe-area-inset-right)' }),
            ...(fills && { minHeight: 0, overflow: 'hidden' }),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: maxContentWidth,
              ...(fills && { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' })
            }}
          >
            {pageHeader}
            {children}
          </Box>
        </Box>
      </Box>

      {!mobile && sidePanel && (
        // Beside the bar and the page, not under the bar: as tall as the window, and still there when the page scrolls.
        <Box
          sx={{ position: 'sticky', top: 0, alignSelf: 'flex-start', height: '100vh', display: 'flex', flexShrink: 0 }}
        >
          {sidePanel}
        </Box>
      )}

      {mobile && !takesScreen && (
        <TabBar
          navGroups={navGroups}
          activeGroup={activeGroup}
          centerTab={centerTab}
          moreOpen={moreOpen}
          onMore={() => setMoreOpen(true)}
        />
      )}

      {isAuthenticated && !mobile && accountMenu}
      {mobile && (
        <MoreSheet
          open={moreOpen}
          onClose={() => setMoreOpen(false)}
          isAuthenticated={isAuthenticated && !authPending}
          authPending={authPending}
          user={user}
          places={overflowGroups}
          isPlaceActive={(group) => group === activeGroup}
          createItems={createItems}
          menuItems={menuItems}
          accountHome={accountItems[0]}
          siteLinks={siteLinks}
          renderItem={menuItem}
          onLogin={onLogin}
          onSignup={onSignup}
          onLogout={onLogout}
        />
      )}

      {onSearch && (
        <SearchDialog
          open={searchOpen}
          placeholder={searchPlaceholder}
          recent={recent}
          onClose={() => setSearchOpen(false)}
          onSubmit={(query) => {
            setSearchOpen(false);
            onSearch(query);
          }}
        />
      )}
    </Box>
  );
}
