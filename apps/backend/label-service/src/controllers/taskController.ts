import { Request } from 'express';
import { ConflictError, handler, routeParam, callerOf } from '@visin/backend-core';
import {
  finishBodySchema,
  nextBodySchema,
  saveAnnotationBodySchema,
  taskAtParamsSchema
} from '../validation/taskSchemas';
import * as jobs from '../services/jobService';
import * as tasks from '../services/taskService';
import { assertCanWork } from '../services/jobAccessService';

export const nextTask = handler({ body: nextBodySchema }, async ({ body, req }) => {
  const user = callerOf(req);
  const job = await jobs.getJob(routeParam(req));
  if (job.status !== 'active') {
    throw new ConflictError(`Job is ${job.status}`);
  }
  await assertCanWork(job, user.id);
  return tasks.nextTask(job, user, body.excludeTaskIds ?? []); // null → nothing left for this user
});

/**
 * Open a copied editor link after checking the actual parent job visibility.
 * The response carries labels without annotator identity.
 */
export const getTask = handler({}, ({ req }) => tasks.getTaskItem(routeParam(req), req.user?.id));

/**
 * The frame at a 0-based position in the job — how the editor steps backwards
 * and forwards through frames that are already labeled, and where a visitor with
 * no queue of their own starts. `data: null` means the position is past the end.
 */
export const getTaskAtIndex = handler({ params: taskAtParamsSchema }, ({ params, req }) =>
  tasks.getTaskItemAtIndex(params.id, Number(params.index), req.user?.id)
);

/** Resolve the task and check the caller may label its job: every write below starts here. */
const workOn = async (req: Request) => {
  const user = callerOf(req);
  const { task, job } = await tasks.getTaskWithJob(routeParam(req));
  await assertCanWork(job, user.id);
  return { user, task, job };
};

const view = (annotation: { status: string; objects: unknown; updatedAt: Date }) => ({
  status: annotation.status,
  objects: annotation.objects,
  updatedAt: annotation.updatedAt
});

/** Autosave of the boxes. */
export const saveAnnotation = handler({ body: saveAnnotationBodySchema }, async ({ body, req }) => {
  const { user, task, job } = await workOn(req);
  return view(await tasks.saveObjects(task, job, user, body));
});

/** Autosave of the mask: the run-length body the editor encodes (see utils/mask). */
export const saveMask = handler({}, async ({ req }) => {
  const { user, task, job } = await workOn(req);
  // oxlint-disable-next-line visin/no-unchecked-body -- the raw mask, checked by the service
  const body: unknown = req.body;
  const annotation = await tasks.saveMask(task, job, user, Buffer.isBuffer(body) ? body : Buffer.alloc(0));
  return { ...view(annotation), mask: { width: annotation.mask?.width, height: annotation.mask?.height } };
});

export const clearMask = handler({}, async ({ req }) => {
  const { user, task, job } = await workOn(req);
  await tasks.clearMask(task, job, user);
});

export const finishDone = handler({ body: finishBodySchema }, async ({ body, req }) => {
  const { user, task, job } = await workOn(req);
  return view(await tasks.finishTask(task, job, user, 'done', body.elapsedMs));
});

export const finishSkip = handler({ body: finishBodySchema }, async ({ body, req }) => {
  const { user, task, job } = await workOn(req);
  return view(await tasks.finishTask(task, job, user, 'skipped', body.elapsedMs));
});
