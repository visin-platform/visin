import { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { AppLayout as SharedAppLayout, createVisinNavigation, labelLayoutFor } from '@visin/frontend-core';
import { useAuth } from '../contexts/AuthContext';
import { getGlobalConfig } from '../config/ConfigProvider';

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const config = getGlobalConfig();
  const layout = labelLayoutFor(useLocation().pathname);

  // Same menu as vision-front, only with the ownership flipped: Jobs are local
  // routes here and the Vision sections link across.
  const { groups, accountItems, menuItems } = createVisinNavigation('label', {
    vision: config.VISION_FRONT_URL,
    account: config.ACCOUNT_FRONT_URL
  });

  return (
    <SharedAppLayout
      appName="Labeling"
      navGroups={groups}
      accountItems={accountItems}
      menuItems={menuItems}
      user={user}
      // Jobs and the workbench serve anonymous visitors now, so the menu has
      // to offer a way in rather than assuming there is already a session.
      isAuthenticated={isAuthenticated}
      onLogin={login}
      onLogout={logout}
      {...layout}
    >
      {children}
    </SharedAppLayout>
  );
};

export default AppLayout;
