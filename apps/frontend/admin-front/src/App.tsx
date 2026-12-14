import { Button, CircularProgress } from '@mui/material';
import { Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { ApiError, AppLayout, type AppLayoutSiteLink, usePageTitle } from '@visin/frontend-core';
import { useConfig } from './config/ConfigProvider';
import { useAuth } from './contexts/AuthContext';
import { LEGACY_VIEWS, NAV_GROUPS } from './config/nav';
import UsagePage from './pages/UsagePage';
import ViviPage from './pages/ViviPage';
import Audit from './pages/AuditPage';
import Gate from './components/Gate';
import Policies from './pages/PoliciesPage';
import Runs from './pages/RunsPage';
import Users from './pages/UsersPage';
import { useAdminMe } from './queries/useAdminMe';

/** `/?view=vivi` and the like, from before each section had a path of its own, go to the section. */
function Home() {
  const [params] = useSearchParams();
  const target = LEGACY_VIEWS[params.get('view') ?? ''] ?? '/users';
  params.delete('view');
  const rest = params.toString();
  return <Navigate to={`${target}${rest ? `?${rest}` : ''}`} replace />;
}

function Admin() {
  const { pathname } = useLocation();
  const sectionName = NAV_GROUPS.flatMap((group) => group.items).find((item) => item.path === pathname)?.text;
  usePageTitle(sectionName ? `${sectionName} · Visin Administration` : 'Visin Administration');
  const config = useConfig();
  const { user, logout } = useAuth();
  const siteLinks: AppLayoutSiteLink[] = [
    ...(config.SHELL_FRONT_URL ? [{ text: 'Back to Visin', href: config.SHELL_FRONT_URL }] : []),
    ...(config.GRAFANA_URL ? [{ text: 'Grafana', href: config.GRAFANA_URL, newTab: true }] : [])
  ];
  return (
    <AppLayout
      appName="Administration"
      navGroups={NAV_GROUPS}
      user={user}
      onLogout={() => void logout()}
      siteLinks={siteLinks}
      maxContentWidth={1200}
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/users" element={<Users />} />
        <Route path="/vivi" element={<ViviPage />} />
        <Route path="/policies" element={<Policies />} />
        <Route path="/usage" element={<UsagePage />} />
        <Route path="/runs" element={<Runs />} />
        <Route path="/history" element={<Audit />} />
        <Route path="*" element={<Navigate to="/users" replace />} />
      </Routes>
    </AppLayout>
  );
}

/**
 * Administration is for platform administrators. Whether someone is one is for admin-service to say, on every
 * request; this only decides what to show first: the page itself, or a page saying why not.
 */
export default function App() {
  const config = useConfig();
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();
  const me = useAdminMe(user?.id, isAuthenticated);
  const backToVisin = config.SHELL_FRONT_URL ? <Button href={config.SHELL_FRONT_URL}>Back to Visin</Button> : null;

  if (isLoading || (isAuthenticated && me.isPending))
    return (
      <Gate title="Checking your access…" actions={<CircularProgress aria-label="Checking administrator access" />} />
    );
  if (!isAuthenticated)
    return (
      <Gate
        title="Sign in to administer Visin"
        actions={
          <>
            <Button variant="contained" onClick={login}>
              Sign in
            </Button>
            {backToVisin}
          </>
        }
      >
        Administration is for platform administrators.
      </Gate>
    );
  if (me.isError) {
    const refused = me.error instanceof ApiError && (me.error.status === 403 || me.error.status === 401);
    return refused ? (
      <Gate
        title="This account is not a platform administrator"
        actions={
          <>
            {backToVisin}
            <Button onClick={() => void logout()}>Sign out</Button>
          </>
        }
      >
        You are signed in as {user?.email}. Ask a platform administrator to give this account the role, or sign in with
        another.
      </Gate>
    ) : (
      <Gate
        title="Administration is not reachable"
        actions={
          <>
            <Button variant="contained" onClick={() => void me.refetch()}>
              Try again
            </Button>
            {backToVisin}
          </>
        }
      >
        {me.error.message}
      </Gate>
    );
  }
  return <Admin />;
}
