import { useMemo } from 'react';
import { Box, Button } from '@mui/material';
import { usePageTitle, LiveUpdatesButton } from '@visin/frontend-core';
import { Assignment, AutoAwesome, TimerOutlined, Folder, ModelTraining, PlayArrow, School } from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { useConfig } from '../config/ConfigProvider';
import { remainingTasks } from '../services/homeApi';
import { GreetingHeader } from '../components/home/GreetingHeader';
import { QuickActions } from '../components/home/QuickActions';
import { StatTiles, type StatTile } from '../components/home/StatTiles';
import { TrainingsSection } from '../components/home/TrainingsSection';
import { ProjectsSection } from '../components/home/ProjectsSection';
import { LabelingSection } from '../components/home/LabelingSection';
import { FindingsSection } from '../components/home/FindingsSection';
import { GetStarted } from '../components/home/GetStarted';
import { InvitationsCard } from '../components/home/InvitationsCard';
import { useChatDock } from '../components/chat/chatDock';
import { activityWeeks } from '../components/home/activityWeeks';
import { RecentSection } from '../components/home/RecentSection';
import {
  useHomeFindings,
  useHomeProjects,
  useHomeTrainings,
  useInvitations,
  useLabelingJobs,
  useMyGroups,
  useMyProjects
} from '../queries/useHome';

const RECENT_TRAININGS = 5;
const RECENT_FINDINGS = 4;

interface HomePageProps {
  userName?: string;
  /** Injectable so a test need not freeze the clock. */
  now?: Date;
}

/**
 * Where a signed-in session opens. Built like the first screen of a phone app
 * rather than a web page: a title, one-tap shortcuts, the few numbers worth a
 * glance, then what changed, as grouped lists. From md up the lists sit in two
 * columns and the same page reads as a dashboard.
 *
 * Each part is fed by one service and left out where that service's URL is not
 * configured, rather than shown failing.
 */
export function HomePage({ userName, now }: HomePageProps) {
  usePageTitle('Home · Visin');
  const config = useConfig();
  const chat = useChatDock();
  const vision = Boolean(config.VISION_PUBLIC_URL);
  const label = Boolean(config.LABEL_PUBLIC_URL);
  const groups = Boolean(config.GROUP_PUBLIC_URL);
  const today = useMemo(() => now ?? new Date(), [now]);

  const { running, recent, stats, livePaused, toggleLive } = useHomeTrainings(RECENT_TRAININGS, vision);
  const weeks = useMemo(
    () => (stats.data?.weekly ? activityWeeks(stats.data.weekly, now ?? new Date()) : undefined),
    [stats.data, now]
  );
  const latest = recent.data?.trainings.find((training) => training.projectId);
  const projects = useHomeProjects(vision);
  const invitations = useInvitations(groups);
  // "Get started" is for someone with nothing yet: no project of their own and no group.
  const myProjects = useMyProjects(vision);
  const myGroups = useMyGroups(vision);
  const newcomer = myProjects.data?.length === 0 && myGroups.data?.length === 0;
  // `?tutorial=1` brings the card back for anyone; in the URL only, so nothing is remembered.
  const [searchParams, setSearchParams] = useSearchParams();
  const reopened = searchParams.get('tutorial') === '1';
  const setReopened = (open: boolean) =>
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params);
        if (open) next.set('tutorial', '1');
        else next.delete('tutorial');
        return next;
      },
      { replace: true }
    );
  const jobs = useLabelingJobs(label);
  const findings = useHomeFindings(RECENT_FINDINGS, vision);

  const projectNames = useMemo(
    () => new Map((projects.data ?? []).map((project) => [project._id, project.name])),
    [projects.data]
  );

  const tiles: StatTile[] = [
    ...(vision
      ? [
          {
            label: 'Projects',
            to: '/projects',
            icon: <Folder />,
            value: projects.data?.length,
            loading: projects.isPending,
            failed: projects.isError
          },
          {
            label: 'Runs',
            to: '/trainings',
            icon: <ModelTraining />,
            value: recent.data?.total,
            loading: recent.isPending,
            failed: recent.isError,
            trend: !stats.isError && weeks ? { weeks, metric: 'trainings' as const } : undefined
          },
          {
            label: 'Training hours',
            to: '/trainings',
            icon: <TimerOutlined />,
            value: stats.data?.totalHours,
            decimals: 1,
            loading: stats.isPending,
            failed: stats.isError,
            trend: weeks ? { weeks, metric: 'hours' as const } : undefined
          },
          {
            label: 'Running now',
            to: '/trainings',
            icon: <PlayArrow />,
            value: running.data?.total,
            loading: running.isPending,
            failed: running.isError
          }
        ]
      : []),
    ...(label
      ? [
          {
            label: 'Tasks to label',
            to: '/jobs',
            icon: <Assignment />,
            value: jobs.data?.reduce((sum, job) => sum + remainingTasks(job), 0),
            loading: jobs.isPending,
            failed: jobs.isError
          }
        ]
      : [])
  ];

  const column = { display: 'flex', flexDirection: 'column', gap: { xs: 3, md: 4 }, minWidth: 0 } as const;

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto', ...column }}>
      <GreetingHeader name={userName} now={today} />

      <QuickActions apps={{ vision: Boolean(config.VISION_FRONT_URL) }} />
      {chat.available && latest && (
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<AutoAwesome />}
            onClick={() =>
              chat.openWith({
                kind: 'assistant',
                projectId: latest.projectId,
                trainingIds: [latest._id],
                title: latest.name
              })
            }
          >
            Ask the analyst
          </Button>
          <Box component="span" sx={{ color: 'text.secondary', fontSize: 14 }}>
            Summarize {latest.name}
          </Box>
        </Box>
      )}

      <InvitationsCard query={invitations} />

      {newcomer || reopened ? (
        <GetStarted
          hasAccountApp={Boolean(config.ACCOUNT_FRONT_URL)}
          onClose={newcomer ? undefined : () => setReopened(false)}
        />
      ) : (
        <>
          {tiles.length > 0 && <StatTiles tiles={tiles} />}
          {vision && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: { xs: -2, md: -3 } }}>
              <Button size="small" startIcon={<School />} onClick={() => setReopened(true)}>
                Getting started
              </Button>
            </Box>
          )}
        </>
      )}

      {toggleLive && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: { xs: -2, md: -3 } }}>
          <LiveUpdatesButton paused={livePaused} onToggle={toggleLive} />
        </Box>
      )}

      {/* Two columns from md up, read row by row; one column on a phone in the
          same order: what ran, what there is to label, what was concluded. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
          gap: { xs: 3, md: 4 },
          alignItems: 'start'
        }}
      >
        <RecentSection now={today} />
        {vision && <TrainingsSection query={recent} projectNames={projectNames} now={today} />}
        {label && <LabelingSection query={jobs} />}
        {vision && <FindingsSection query={findings} projectNames={projectNames} now={today} />}
        {vision && <ProjectsSection query={projects} now={today} />}
      </Box>
    </Box>
  );
}

export default HomePage;
