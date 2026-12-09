import type { ActivityWeek } from '../components/home/activityWeeks';
import { createApiClient } from '@visin/frontend-core';
import { getGlobalConfig } from '../config/ConfigProvider';
import { stripTrailingSlash } from '../utils/stripTrailingSlash';
import type { components } from '../types/generated/visionApi';

type Schemas = components['schemas'];

export type TrainingStatus = Schemas['Training']['status'];

/** The fields of a training the home page reads; vision-service sends more. */
export type HomeTraining = Pick<Schemas['Training'], '_id' | 'name' | 'projectId' | 'status' | 'updatedAt'>;

// The spec lists no `required` fields for a project, but every list row has these.
export type HomeProject = Required<Pick<Schemas['Project'], '_id' | 'name' | 'visibility' | 'updatedAt'>> &
  Pick<Schemas['Project'], 'slug'>;

/** An invitation addressed to the viewer, from a group's owner or admin. */
export interface HomeInvitation {
  id: string;
  groupId: string;
  groupName: string;
  role: 'owner' | 'admin' | 'member';
  invitedBy?: string;
  expiresAt: string;
}

export interface HomeJob {
  _id: string;
  name: string;
  tasksCount: number;
  /** Present on label-service's list endpoint. */
  progress?: { tasks: number; completed: number };
  updatedAt: string;
}

/** A written conclusion about a project or a run, by a person or an assistant. */
export type HomeFinding = Pick<
  Schemas['Finding'],
  '_id' | 'projectId' | 'trainingId' | 'title' | 'authorKind' | 'authorLabel' | 'createdAt'
>;

interface Envelope<T> {
  success: boolean;
  data: T;
}

// The same services the apps call, from the same origin, with the same session
// cookie. The page leaves out whatever an unset URL would have fed, so these
// are never called against the shell's own origin.
const visionApi = createApiClient({
  baseUrl: () => `${stripTrailingSlash(getGlobalConfig().VISION_PUBLIC_URL ?? '')}/api`
});
const groupApi = createApiClient({
  baseUrl: () => `${stripTrailingSlash(getGlobalConfig().GROUP_PUBLIC_URL ?? '')}/api`
});
const labelApi = createApiClient({
  baseUrl: () => `${stripTrailingSlash(getGlobalConfig().LABEL_PUBLIC_URL ?? '')}/api`
});

export const homeApi = {
  async trainingStats(): Promise<{ totalHours: number; weekly: ActivityWeek[] }> {
    return (await visionApi.get<Envelope<{ totalHours: number; weekly: ActivityWeek[] }>>('/trainings/stats')).data;
  },
  /** Most recently updated first — the server's order — with the total across every page. */
  async trainings(options: {
    limit: number;
    status?: TrainingStatus;
  }): Promise<{ trainings: HomeTraining[]; total: number }> {
    const query = new URLSearchParams({ limit: String(options.limit) });
    if (options.status) {
      query.set('status', options.status);
    }
    const { data } = await visionApi.get<Envelope<{ trainings: HomeTraining[]; pagination?: { total: number } }>>(
      `/trainings?${query}`
    );
    return { trainings: data.trainings, total: data.pagination?.total ?? data.trainings.length };
  },

  /** Every project the viewer can see, most recently updated first. */
  async projects(): Promise<HomeProject[]> {
    return (await visionApi.get<Envelope<HomeProject[]>>('/projects?sortBy=updatedAt&sortOrder=desc')).data;
  },

  /** Projects the viewer can write to (their own, and those their groups edit), newest first. */
  async myProjects(): Promise<HomeProject[]> {
    return (await visionApi.get<Envelope<HomeProject[]>>('/projects?access=contribute&sortBy=updatedAt&sortOrder=desc'))
      .data;
  },

  /** The groups the viewer is in, as vision-service knows them. */
  async myGroups(): Promise<{ id: string; name: string }[]> {
    return (await visionApi.get<Envelope<{ id: string; name: string }[]>>('/write-capabilities/groups')).data;
  },

  /** Findings across every project the viewer can see, newest first. */
  async findings(limit: number): Promise<HomeFinding[]> {
    return (await visionApi.get<Envelope<HomeFinding[]>>(`/findings?limit=${limit}`)).data;
  },

  /** Invitations waiting for the viewer's answer. */
  async invitations(): Promise<HomeInvitation[]> {
    return (await groupApi.get<Envelope<HomeInvitation[]>>('/groups/invitations/mine')).data;
  },

  async answerInvitation(id: string, accept: boolean): Promise<void> {
    await groupApi.post(`/groups/invitations/${id}/${accept ? 'accept' : 'decline'}`);
  },

  /** Active jobs in the viewer's groups: what there is to label. */
  async jobs(): Promise<HomeJob[]> {
    return (await labelApi.get<Envelope<HomeJob[]>>('/jobs?role=worker')).data;
  }
};

/** Tasks of a job still short of their answers. */
export function remainingTasks(job: HomeJob): number {
  return Math.max(0, (job.progress?.tasks ?? job.tasksCount) - (job.progress?.completed ?? 0));
}
