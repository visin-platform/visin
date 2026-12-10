import type { QueryFilter } from 'mongoose';
import { getVisibleProjectIds } from './projectAccessService';
import { tokenProjectId } from '../middleware/projectTokenContext';
import type { IConfig } from '../models/Config';

/**
 * A config belongs to a project and is seen by whoever can read that project.
 * One from before configs had a project, which no migration could place, is
 * seen by its creator alone.
 */
export async function visibleConfigFilter(userId: string | undefined): Promise<QueryFilter<IConfig>> {
  const projectIds = await getVisibleProjectIds(userId);
  return {
    $or: [
      { projectId: { $in: projectIds } },
      ...(userId && !tokenProjectId() ? [{ projectId: null, ownerId: userId }] : [])
    ]
  };
}
