import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

const Vision = () => <div>vision app</div>;
const Label = () => <div>label app</div>;
const Account = () => <div>account app</div>;
const Broken = () => {
  throw new Error('entry unreachable');
};

let labelBroken = false;

vi.mock('../federation/remotes', () => ({
  remoteComponent: vi.fn((app: string) => {
    if (app === 'label') return labelBroken ? Broken : Label;
    return app === 'vision' ? Vision : Account;
  }),
  forgetRemote: vi.fn(() => {
    labelBroken = false;
  })
}));
vi.mock('../components/LoginRedirect', () => ({ default: () => <div>login redirect</div> }));

const { authState } = vi.hoisted(() => ({
  authState: { user: { name: 'Jane Doe' }, isAuthenticated: true, isLoading: false }
}));
vi.mock('../contexts/AuthContext', () => ({ useAuth: () => authState }));
vi.mock('../pages/HomePage', () => ({
  HomePage: ({ userName }: { userName?: string }) => <div>home page for {userName}</div>
}));
vi.mock('../pages/ExplorePage', () => ({ ExplorePage: () => <div>explore page</div> }));
vi.mock('../pages/SearchPage', () => ({ SearchPage: () => <div>search page</div> }));

import ShellRoutes from './index';
import { forgetRemote } from '../federation/remotes';

const Path = () => {
  const { pathname, search } = useLocation();
  return (
    <>
      <div data-testid="path">{pathname}</div>
      <div data-testid="search">{search}</div>
    </>
  );
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ShellRoutes />
      <Path />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
  labelBroken = false;
  Object.assign(authState, { isAuthenticated: true, isLoading: false });
});

describe('ShellRoutes', () => {
  it('opens a signed-in session on its home page', () => {
    renderAt('/');

    expect(screen.getByText('home page for Jane Doe')).toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  });

  it('opens a visitor on Explore, where the root stays the root', () => {
    authState.isAuthenticated = false;
    renderAt('/');

    expect(screen.getByText('explore page')).toBeInTheDocument();
    expect(screen.queryByText(/home page/)).not.toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  });

  it('gives a member Explore as a second page', () => {
    renderAt('/explore');

    expect(screen.getByText('explore page')).toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent('/explore');
  });

  it('keeps a visitor to one address for Explore', () => {
    authState.isAuthenticated = false;
    renderAt('/explore');

    expect(screen.getByText('explore page')).toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  });

  it('takes what a visitor asked of Explore to its one address, rather than dropping it', () => {
    authState.isAuthenticated = false;
    renderAt('/explore?q=swin&type=datasets');

    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
    expect(screen.getByTestId('search')).toHaveTextContent('?q=swin&type=datasets');
  });

  it('keeps what a member asked of Explore where it was', () => {
    renderAt('/explore?q=swin');

    expect(screen.getByText('explore page')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toHaveTextContent('?q=swin');
  });

  it('gives everyone the search page', () => {
    authState.isAuthenticated = false;
    renderAt('/search?q=ann');

    expect(screen.getByText('search page')).toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent('/search');
  });

  it('waits for the session check before showing Explore too', () => {
    authState.isLoading = true;
    renderAt('/explore');

    expect(screen.queryByText('explore page')).not.toBeInTheDocument();
  });

  it('waits for the session check before choosing', () => {
    authState.isLoading = true;
    renderAt('/');

    expect(screen.queryByText(/home page/)).not.toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/);
  });

  it.each([
    ['/projects/p1', 'vision app'],
    ['/jobs/j1/work', 'label app'],
    ['/account/groups', 'account app'],
    ['/invite', 'account app']
  ])('renders the app that owns %s', (path, text) => {
    renderAt(path);

    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('serves the post-login return route itself', () => {
    renderAt('/login');

    expect(screen.getByText('login redirect')).toBeInTheDocument();
  });

  // vision-front forwarded this old address to label-front's domain; in the
  // shell Labeling is a route of the same page.
  it('keeps the old image-labeling address working without leaving the page', () => {
    renderAt('/image-labeling/img1');

    expect(screen.getByText('label app')).toBeInTheDocument();
    expect(screen.getByTestId('path')).toHaveTextContent('/jobs');
  });

  it('says so for a path no app owns', () => {
    renderAt('/nowhere');

    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });

  it('contains an app that fails to load, and retries it on request', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    labelBroken = true;
    renderAt('/jobs');

    expect(screen.getByRole('heading', { name: 'Labeling is unavailable right now.' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('entry unreachable');
    expect(document.title).toBe('Labeling unavailable · Visin');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(forgetRemote).toHaveBeenCalledWith('label');
    expect(screen.getByText('label app')).toBeInTheDocument();
  });
});
