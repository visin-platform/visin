import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const { config, dock } = vi.hoisted(() => ({
  config: {} as Record<string, string | undefined>,
  dock: { available: false, openWith: vi.fn() }
}));
vi.mock('../components/chat/chatDock', () => ({ useChatDock: () => dock }));

vi.mock('../config/ConfigProvider', () => ({ useConfig: () => config, getGlobalConfig: () => config }));
vi.mock('../services/homeApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../services/homeApi')>()),
  homeApi: {
    trainingStats: vi.fn(),
    trainings: vi.fn(),
    projects: vi.fn(),
    jobs: vi.fn(),
    findings: vi.fn(),
    myProjects: vi.fn(),
    myGroups: vi.fn(),
    invitations: vi.fn(),
    answerInvitation: vi.fn()
  }
}));

import { HomePage } from './HomePage';
import { homeApi } from '../services/homeApi';

const api = vi.mocked(homeApi);
const now = new Date(2026, 8, 15, 20, 0);
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3600 * 1000).toISOString();

const trainings = [
  { _id: 't1', name: 'Detector v2', projectId: 'p1', status: 'running' as const, updatedAt: hoursAgo(3) },
  { _id: 't2', name: 'Segmenter', status: 'failed' as const, updatedAt: hoursAgo(24) }
];
const projects = [
  {
    _id: 'p1',
    name: 'Harbour cameras',
    slug: 'harbour-cameras',
    visibility: 'private' as const,
    updatedAt: hoursAgo(5)
  },
  { _id: 'p2', name: 'Orchard drones', visibility: 'public' as const, updatedAt: hoursAgo(48) }
];
const jobs = [
  {
    _id: 'j1',
    name: 'Crate outlines',
    tasksCount: 100,
    progress: { tasks: 100, completed: 40 },
    updatedAt: hoursAgo(1)
  },
  { _id: 'j2', name: 'Blossom masks', tasksCount: 20, updatedAt: hoursAgo(2) }
];
const findings = [
  {
    _id: 'f1',
    projectId: 'p1',
    trainingId: 't1',
    title: 'Augmentation helps small crates',
    authorKind: 'assistant' as const,
    authorLabel: 'Claude',
    createdAt: hoursAgo(2)
  },
  {
    _id: 'f2',
    projectId: 'p2',
    title: 'Night frames need their own split',
    authorKind: 'person' as const,
    authorLabel: 'Jane Doe',
    createdAt: hoursAgo(26)
  }
];

const renderHome = (userName: string | undefined = 'Jane Doe', path = '/') =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <HomePage userName={userName} now={now} />
      </MemoryRouter>
    </QueryClientProvider>
  );

const section = (name: string) => within(screen.getByRole('region', { name }));

beforeEach(() => {
  vi.clearAllMocks();
  dock.available = false;
  Object.assign(config, {
    VISION_PUBLIC_URL: 'https://vision-api.test',
    LABEL_PUBLIC_URL: 'https://label-api.test',
    VISION_FRONT_URL: 'https://vision.test',
    LABEL_FRONT_URL: 'https://label.test'
  });
  api.trainings.mockImplementation(async ({ status }) =>
    status === 'running' ? { trainings: [trainings[0]], total: 1 } : { trainings, total: 12 }
  );
  api.trainingStats.mockResolvedValue({ totalHours: 8.5, weekly: [] });
  api.projects.mockResolvedValue(projects);
  api.jobs.mockResolvedValue(jobs);
  api.findings.mockResolvedValue(findings);
  api.myProjects.mockResolvedValue([projects[0]]);
  api.myGroups.mockResolvedValue([]);
  api.invitations.mockResolvedValue([]);
  api.answerInvitation.mockResolvedValue(undefined);
});

describe('Invitations', () => {
  const invitation = {
    id: 'i1',
    groupId: 'g1',
    groupName: 'Road team',
    role: 'admin' as const,
    invitedBy: 'owner@example.test',
    expiresAt: hoursAgo(-24)
  };

  it('shows invitations first, and joins one from the home page', async () => {
    config.GROUP_PUBLIC_URL = 'https://group-api.test';
    api.invitations.mockResolvedValue([invitation]);
    renderHome();

    const card = within(await screen.findByRole('region', { name: 'You are invited to a group' }));
    expect(card.getByText('Invited by owner@example.test')).toBeInTheDocument();
    fireEvent.click(card.getByRole('button', { name: 'Join Road team' }));

    await waitFor(() => expect(api.answerInvitation).toHaveBeenCalledWith('i1', true));
    // Joining changes the viewer's groups and projects: the page asks again.
    await waitFor(() => expect(api.invitations).toHaveBeenCalledTimes(2));
  });

  it('declines, and says so when an answer fails', async () => {
    config.GROUP_PUBLIC_URL = 'https://group-api.test';
    api.invitations.mockResolvedValue([invitation, { ...invitation, id: 'i2', groupName: 'Night team' }]);
    api.answerInvitation.mockRejectedValue(new Error('Invitation is invalid or expired'));
    renderHome();

    fireEvent.click(await screen.findByRole('button', { name: 'Decline Night team' }));
    expect(await screen.findByText('Invitation is invalid or expired')).toBeInTheDocument();
    expect(api.answerInvitation).toHaveBeenCalledWith('i2', false);
    expect(screen.getByRole('region', { name: 'You are invited to groups' })).toBeInTheDocument();
  });

  it('is left out without group-service, or with nothing waiting', async () => {
    delete config.GROUP_PUBLIC_URL;
    renderHome();
    await screen.findByRole('region', { name: 'Recent trainings' });
    expect(api.invitations).not.toHaveBeenCalled();
    expect(screen.queryByRole('region', { name: /You are invited/ })).not.toBeInTheDocument();
  });
});

describe('Get started', () => {
  const newcomer = () => {
    api.myProjects.mockResolvedValue([]);
    api.myGroups.mockResolvedValue([]);
  };

  it('greets someone with no project and no group, in place of the tiles and with no way to hide it', async () => {
    newcomer();
    config.ACCOUNT_FRONT_URL = 'https://account.test';
    renderHome();

    const card = within(await screen.findByRole('region', { name: 'Get started' }));
    expect(card.getByRole('link', { name: 'Create a project' })).toHaveAttribute('href', '/projects?new=1');
    expect(card.getByRole('link', { name: 'Account → Groups' })).toHaveAttribute('href', '/account/groups');
    expect(card.queryByRole('button', { name: 'Close getting started' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Getting started' })).not.toBeInTheDocument();
  });

  it('leaves the groups link out without account-front', async () => {
    newcomer();
    delete config.ACCOUNT_FRONT_URL;
    renderHome();
    const card = within(await screen.findByRole('region', { name: 'Get started' }));
    expect(card.queryByRole('link', { name: 'Account → Groups' })).not.toBeInTheDocument();
  });

  it('is not shown to someone with a project, or in a group, but comes back on request', async () => {
    api.myProjects.mockResolvedValue([]);
    api.myGroups.mockResolvedValue([{ id: 'g1', name: 'Team' }]);
    renderHome();

    fireEvent.click(await screen.findByRole('button', { name: 'Getting started' }));
    expect(await screen.findByRole('region', { name: 'Get started' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close getting started' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Get started' })).not.toBeInTheDocument());
  });
});

describe('HomePage', () => {
  it('greets the viewer by first name under the date', () => {
    renderHome();

    expect(screen.getByRole('heading', { level: 1, name: 'Good evening, Jane' })).toBeInTheDocument();
    expect(
      screen.getByText(now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))
    ).toBeInTheDocument();
  });

  it('welcomes a viewer with no name', () => {
    renderHome('');

    expect(screen.getByRole('heading', { level: 1, name: 'Welcome to Visin' })).toBeInTheDocument();
  });

  it('offers one-tap shortcuts into the apps', () => {
    renderHome();

    const shortcuts = within(screen.getByRole('navigation', { name: 'Shortcuts' }));
    expect(shortcuts.getByRole('link', { name: 'Leaderboards' })).toHaveAttribute('href', '/leaderboards');
    expect(shortcuts.getByRole('link', { name: 'Trainings' })).toHaveAttribute('href', '/trainings');
    expect(shortcuts.queryByRole('link', { name: 'New job' })).not.toBeInTheDocument();
  });

  it('sums up projects, trainings, running runs and the tasks left to label', async () => {
    renderHome();

    const summary = within(screen.getByRole('region', { name: 'Summary' }));
    const tile = (label: string) => summary.getByText(label).closest('a')!;
    await waitFor(() => {
      expect(within(tile('Projects')).getByLabelText('2')).toBeInTheDocument();
      expect(within(tile('Trainings')).getByLabelText('12')).toBeInTheDocument();
      expect(within(tile('Running now')).getByLabelText('1')).toBeInTheDocument();
      expect(within(tile('Training hours')).getByLabelText('8.5')).toBeInTheDocument();
      // 60 left of the first job, all 20 of the second.
      expect(within(tile('Tasks to label')).getByLabelText('80')).toBeInTheDocument();
    });
    expect(tile('Tasks to label')).toHaveAttribute('href', '/jobs');
  });

  it('lists recent trainings with their status, project and age', async () => {
    renderHome();

    const detector = await section('Recent trainings').findByRole('link', { name: /Detector v2/ });
    expect(detector).toHaveAttribute('href', '/trainings/t1');
    await waitFor(() => expect(detector).toHaveTextContent('Running · Harbour cameras · 3 hours ago'));
    expect(section('Recent trainings').getByRole('link', { name: /Segmenter/ })).toHaveTextContent(
      'Failed · yesterday'
    );
    expect(section('Recent trainings').getByRole('link', { name: 'See all trainings' })).toHaveAttribute(
      'href',
      '/trainings'
    );
  });

  it('lists projects, opened by slug where they have one', async () => {
    renderHome();

    const harbour = await section('Projects').findByRole('link', { name: /Harbour cameras/ });
    expect(harbour).toHaveAttribute('href', '/projects/harbour-cameras');
    expect(harbour).toHaveTextContent('Private · 5 hours ago');
    expect(section('Projects').getByRole('link', { name: /Orchard drones/ })).toHaveAttribute('href', '/projects/p2');
  });

  it('shows how far each active labeling job has got', async () => {
    renderHome();

    const crates = await section('Labeling').findByRole('link', { name: /Crate outlines/ });
    expect(crates).toHaveAttribute('href', '/jobs/j1');
    expect(crates).toHaveTextContent('40 of 100 tasks done');
    expect(within(crates).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '40');
    expect(section('Labeling').getByRole('link', { name: /Blossom masks/ })).toHaveTextContent('0 of 20 tasks done');
  });

  it('lists recent analysis, saying who wrote it and opening where it is kept', async () => {
    renderHome();

    const crates = await section('Recent analysis').findByRole('link', { name: /Augmentation helps small crates/ });
    expect(crates).toHaveAttribute('href', '/trainings/t1');
    await waitFor(() => expect(crates).toHaveTextContent('AI · Claude · Harbour cameras · 2 hours ago'));

    const night = section('Recent analysis').getByRole('link', { name: /Night frames need their own split/ });
    expect(night).toHaveAttribute('href', '/projects/p2?tab=analysis');
    expect(night).toHaveTextContent('Jane Doe · Orchard drones · yesterday');
  });

  it('says so when there is nothing to list', async () => {
    api.trainings.mockResolvedValue({ trainings: [], total: 0 });
    renderHome();

    expect(await section('Recent trainings').findByText(/No trainings yet/)).toBeInTheDocument();
  });

  it('offers a retry where a section failed to load', async () => {
    api.projects.mockRejectedValueOnce(new Error('down'));
    renderHome();

    expect(await section('Projects').findByText('Could not load projects.')).toBeInTheDocument();
    fireEvent.click(section('Projects').getByRole('button', { name: 'Retry' }));

    expect(await section('Projects').findByRole('link', { name: /Harbour cameras/ })).toBeInTheDocument();
    expect(api.projects).toHaveBeenCalledTimes(2);
  });

  it('leaves out labeling where label-service is not configured', async () => {
    config.LABEL_PUBLIC_URL = undefined;
    config.LABEL_FRONT_URL = undefined;
    renderHome();

    await section('Recent trainings').findByRole('link', { name: /Detector v2/ });
    expect(screen.queryByRole('region', { name: 'Labeling' })).not.toBeInTheDocument();
    expect(screen.queryByText('Tasks to label')).not.toBeInTheDocument();
    expect(api.jobs).not.toHaveBeenCalled();
  });

  it('leaves out trainings and projects where vision-service is not configured', async () => {
    config.VISION_PUBLIC_URL = undefined;
    renderHome();

    await section('Labeling').findByRole('link', { name: /Crate outlines/ });
    expect(screen.queryByRole('region', { name: 'Recent trainings' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Projects' })).not.toBeInTheDocument();
    expect(api.trainings).not.toHaveBeenCalled();
  });
});

describe('a run that is training', () => {
  const calls = (running: boolean) =>
    api.trainings.mock.calls.filter(([options]) => (options.status === 'running') === running).length;

  it('shows a pulsing dot on that run only', async () => {
    renderHome();
    const trainingsSection = section('Recent trainings');
    const detector = (await trainingsSection.findByText('Detector v2')).closest('a')!;
    expect(within(detector).getByTestId('live-dot')).toBeInTheDocument();
    const segmenter = trainingsSection.getByText('Segmenter').closest('a')!;
    expect(within(segmenter).queryByTestId('live-dot')).not.toBeInTheDocument();
  });

  it('is read again as it goes, while one is running', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      renderHome();
      await screen.findByText('Detector v2');
      const before = calls(false);
      await vi.advanceTimersByTimeAsync(5100);
      await waitFor(() => expect(calls(false)).toBeGreaterThan(before));
    } finally {
      vi.useRealTimers();
    }
  });

  it('leaves a quiet page quiet: only a cheap look for a run starting, now and then', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      api.trainings.mockImplementation(async ({ status }) =>
        status === 'running' ? { trainings: [], total: 0 } : { trainings: [trainings[1]], total: 1 }
      );
      renderHome();
      await screen.findByText('Segmenter');
      const listBefore = calls(false);
      const lookBefore = calls(true);
      await vi.advanceTimersByTimeAsync(14_000);
      expect(calls(true)).toBe(lookBefore);
      await vi.advanceTimersByTimeAsync(2_000);
      await waitFor(() => expect(calls(true)).toBeGreaterThan(lookBefore));
      // The list is not read again for a look that found nothing.
      expect(calls(false)).toBe(listBefore);
    } finally {
      vi.useRealTimers();
    }
  });

  it('starts reading the list quickly once the look finds a run', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      let started = false;
      api.trainings.mockImplementation(async ({ status }) => {
        if (status === 'running')
          return started ? { trainings: [trainings[0]], total: 1 } : { trainings: [], total: 0 };
        return { trainings: started ? [trainings[0]] : [trainings[1]], total: 1 };
      });
      renderHome();
      await screen.findByText('Segmenter');
      started = true;
      // The look (within 15 s) finds the run; the list, which polls only while there is one, then follows (5 s).
      await vi.advanceTimersByTimeAsync(15_100);
      await waitFor(() => expect(calls(true)).toBeGreaterThan(1));
      await vi.advanceTimersByTimeAsync(5_100);
      await screen.findByText('Detector v2');
      expect(within(screen.getByText('Detector v2').closest('a')!).getByTestId('live-dot')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});

it('opens the analyst on the latest run with the existing summary starters', async () => {
  dock.available = true;
  renderHome();
  fireEvent.click(await screen.findByRole('button', { name: 'Ask the analyst' }));
  expect(dock.openWith).toHaveBeenCalledWith({
    kind: 'assistant',
    projectId: 'p1',
    trainingIds: ['t1'],
    title: 'Detector v2'
  });
  expect(screen.getByText('Summarize Detector v2')).toBeInTheDocument();
});
it('does not suggest an analyst context before any run is available', async () => {
  dock.available = true;
  api.trainings.mockResolvedValue({ trainings: [], total: 0 });
  renderHome();
  await screen.findByText('No trainings yet. A run shows up here once its pipeline reports it.');
  expect(screen.queryByRole('button', { name: 'Ask the analyst' })).not.toBeInTheDocument();
});
