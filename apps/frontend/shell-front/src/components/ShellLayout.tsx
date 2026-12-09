import { ReactNode, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Add, AddTask, AutoAwesome, Forum, GitHub, MenuBook, PhotoLibrary } from '@mui/icons-material';
import {
  AppLayout,
  createVisinNavigation,
  useCompactLayout,
  useRecentVisits,
  type AppLayoutCenterTab,
  type AppLayoutNavItem,
  type AppLayoutSiteLink
} from '@visin/frontend-core';
import { useConfig } from '../config/ConfigProvider';
import { useAuth } from '../contexts/AuthContext';
import { APPS, appForPath } from '../config/apps';
import { visitIcon, visitLabel } from './home/visitKinds';
import { ChatButton, ChatSidePanel } from './chat/ChatDock';
import { MobileChat } from './chat/MobileChat';
import { useChatDock } from './chat/chatDock';
import { useThreadHistory } from './chat/useThreadHistory';
import { useChatUnread } from '../queries/useChatUnread';
import { useCarriedPageContext } from './chat/carryPageContext';
import { useCanConfigureAnalyst } from '../queries/useCanConfigureAnalyst';
import { useIsPlatformAdmin } from '../queries/useIsPlatformAdmin';
import { usePublicHandle } from '../queries/usePublicHandle';
import { beforeLogout } from './chat/notifications';

/** Outside any app's routes (Home, Explore, the not-found page): the widest frame, no header. */
const NO_APP_LAYOUT = { maxContentWidth: 1600, showPageHeader: false };

/**
 * Every app renders on this page, so no entry of the menu links across. A visitor's
 * menu leaves out what needs an account, so none of it leads to a sign-in wall.
 */
const APP_LIST = ['shell', 'vision', 'label', 'account'] as const;
const VISITOR_NAVIGATION = createVisinNavigation(APP_LIST, {}, { isAuthenticated: false });

/** The project's source, which is the same for every deployment of it. */
const GITHUB_URL = 'https://github.com/visin-platform';

/** How many recent places the search box offers. */
const RECENT_OFFERED = 6;

/** What the New menu creates. Each opens the page that makes it, with its form already open. */
const CREATE_ITEMS: AppLayoutNavItem[] = [
  { text: 'Project', icon: <Add />, path: '/projects?create=1' },
  { text: 'Dataset', icon: <PhotoLibrary />, path: '/datasets?create=1' },
  { text: 'Labeling job', icon: <AddTask />, path: '/jobs/new' }
];

/**
 * The shared navigation, mounted once for the whole session. Only the frame
 * around the content (width, page header) follows the app being shown, which
 * re-renders this rather than replacing it.
 */
const ShellLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const config = useConfig();
  const { user, isAuthenticated, isLoading, login, signup, logout } = useAuth();
  const chat = useChatDock();
  const compact = useCompactLayout();
  const app = appForPath(pathname);
  const definition = app ? APPS[app] : null;
  const layout = definition ? definition.layout(pathname) : NO_APP_LAYOUT;
  // Account's Analyst section is for platform administrators, which chat-service says.
  const analystSettings = useCanConfigureAnalyst();
  // Administration is admin-front, a separate app: its entry is a link out, for platform administrators only.
  const platformAdmin = useIsPlatformAdmin();
  const adminUrl = config.ADMIN_FRONT_URL;
  const publicHandle = usePublicHandle();
  const memberNavigation = useMemo(
    () => createVisinNavigation(APP_LIST, { admin: adminUrl }, { analystSettings, platformAdmin, publicHandle }),
    [adminUrl, analystSettings, platformAdmin, publicHandle]
  );
  const navigation = isAuthenticated ? memberNavigation : VISITOR_NAVIGATION;
  // Where this browser was lately, offered by the search box before anything is typed.
  const recent = useRecentVisits()
    .slice(0, RECENT_OFFERED)
    .map((visit) => ({
      key: `${visit.kind}:${visit.id}`,
      text: visit.name,
      secondary: visitLabel(visit.kind),
      icon: visitIcon(visit.kind),
      path: visit.path
    }));

  // Docs and About live on the landing site; without its address there is nothing to link to. They are icons in the
  // top bar. A visitor also gets the pitch page, in words: an "i" icon does not say it is the answer to "what is
  // this?", and a member, who has found out, does not need it.
  const landing = config.LANDING_FRONT_URL?.replace(/\/$/, '');
  const siteLinks: AppLayoutSiteLink[] = [
    ...(landing
      ? [
          { text: 'Docs', href: `${landing}/docs`, icon: <MenuBook /> },
          ...(isAuthenticated ? [] : [{ text: 'What is Visin?', href: `${landing}/about` }])
        ]
      : []),
    { text: 'GitHub', href: GITHUB_URL, icon: <GitHub />, newTab: true }
  ];

  // On a phone chat is a tab in the middle of the bar, where a thumb rests, not an icon at the top. Its list sits
  // between the bars; a conversation takes the whole screen and the browser's back button returns to the list.
  const chatTitle = chat.available ? 'Chat' : 'Ask Vivi';
  const phoneChat = compact && app === 'chat';
  const inThread = useThreadHistory(phoneChat);
  const unread = useChatUnread(chat.available && compact);
  useCarriedPageContext(phoneChat);
  const centerTab: AppLayoutCenterTab | undefined =
    compact && (chat.available || chat.guest)
      ? {
          label: chatTitle,
          icon: chat.available ? <Forum /> : <AutoAwesome />,
          path: '/chat',
          badge: unread,
          ariaLabel: unread > 0 ? `Chat, ${unread} unread` : undefined
        }
      : undefined;

  return (
    <AppLayout
      appName={definition?.title ?? 'Visin'}
      navGroups={navigation.groups}
      homePath="/"
      accountItems={navigation.accountItems}
      menuItems={navigation.menuItems}
      user={user}
      isAuthenticated={isAuthenticated}
      authPending={isLoading}
      onLogin={login}
      onSignup={signup}
      onLogout={() => void beforeLogout().then(() => logout())}
      onSearch={(query) => navigate(`/search?q=${encodeURIComponent(query)}`)}
      searchPlaceholder="Search Visin…"
      recent={recent}
      createItems={CREATE_ITEMS}
      siteLinks={siteLinks}
      maxContentWidth={layout.maxContentWidth}
      showPageHeader={layout.showPageHeader}
      // Chat is a companion to whatever page is open, not a place in the menu: a button in the bar, and a panel
      // docked beside the page.
      headerActions={!compact && (chat.available || chat.guest) ? <ChatButton /> : undefined}
      sidePanel={chat.open ? <ChatSidePanel /> : undefined}
      centerTab={centerTab}
      flush={phoneChat}
      immersive={inThread}
    >
      {phoneChat ? <MobileChat title={chatTitle} /> : children}
    </AppLayout>
  );
};

export default ShellLayout;
