import { logger, trashCutoff, errorMessage } from '@visin/backend-core';
import { isValidObjectId } from 'mongoose';
import Project, { type IProject } from '../models/Project';
import Training from '../models/Training';
import RunSample from '../models/RunSample';
import RunSampleBatch from '../models/RunSampleBatch';
import JudgePair from '../models/JudgePair';
import JudgeDisagreement from '../models/JudgeDisagreement';
import Epoch from '../models/Epoch';
import Evaluation from '../models/Evaluation';
import Suite from '../models/Suite';
import { reserveSuiteSlug } from './suiteSlugService';
import { invalidatePublic } from './publicCache';
import { purgeRunEvaluations } from './runEvaluations';
import Benchmark from '../models/Benchmark';
import EpochVisualization from '../models/EpochVisualization';
import Comparison from '../models/Comparison';
import Finding from '../models/Finding';
import { forgetPaperDocument } from './paperDocumentService';
import Paper from '../models/Paper';
import Config from '../models/Config';
import { deleteFiles } from '../clients/fileServiceClient';

/** Remove cached judge comparisons, and the disagreements stored for them, that involve any of these evaluations. */
async function purgeJudgePairs(evaluationIds: string[]): Promise<void> {
  if (!evaluationIds.length) return;
  const pairs = await JudgePair.find({
    $or: [
      { evaluationA: { $in: evaluationIds } },
      { evaluationB: { $in: evaluationIds } },
      { referenceEvaluationId: { $in: evaluationIds } }
    ]
  })
    .select('_id')
    .lean();
  const ids = pairs.map((pair) => String(pair._id));
  if (!ids.length) return;
  await JudgeDisagreement.deleteMany({ pair: { $in: ids } });
  await JudgePair.deleteMany({ _id: { $in: ids } });
}

/**
 * Delete trainings for good, with everything under them: epochs, test results,
 * benchmarks, visualizations and their stored files. They are also pulled out
 * of every comparison that lists them.
 *
 * Files go first: when file-service fails, this throws with the records still
 * in place, so the next run finds them and tries again. Idempotent.
 */
export async function purgeTrainings(trainingIds: string[]): Promise<void> {
  if (trainingIds.length === 0) return;
  const epochUuids = (await Epoch.find({ trainingId: { $in: trainingIds } }).select('epoch_uuid')).map(
    (epoch) => epoch.epoch_uuid
  );
  const visualizations = await EpochVisualization.find({ epoch_uuid: { $in: epochUuids } }).select('fileId');
  // The model files a run kept on this deployment go with it; a pointer to a Hub repo has none.
  const kept = await Training.find({ _id: { $in: trainingIds } })
    .select('models')
    .lean();
  const linkedEvaluations = await Evaluation.find({ 'source.trainingId': { $in: trainingIds } })
    .select('_id')
    .lean();
  const linkedIds = linkedEvaluations.map((evaluation) => String(evaluation._id));
  const modelFiles = kept.flatMap((training) =>
    (training.models ?? []).flatMap((model) => (model.provider === 'visin' && model.fileId ? [model.fileId] : []))
  );
  await deleteFiles([...visualizations.map((visualization) => visualization.fileId), ...modelFiles]);

  await EpochVisualization.deleteMany({ epoch_uuid: { $in: epochUuids } });
  await purgeJudgePairs(linkedIds);
  await purgeRunEvaluations({ trainingIds, epochUuids });
  await Benchmark.deleteMany({ training_id: { $in: trainingIds } });
  await Epoch.deleteMany({ trainingId: { $in: trainingIds } });
  await RunSample.deleteMany({ trainingId: { $in: trainingIds } });
  await RunSampleBatch.deleteMany({ trainingId: { $in: trainingIds } });
  await Comparison.updateMany({ itemIds: { $in: trainingIds } }, { $pull: { itemIds: { $in: trainingIds } } });
  await Training.deleteMany({ _id: { $in: trainingIds } });
}

/**
 * Delete this project's suites that no evaluation uses any more, and any suite of a project that is already gone
 * which this project's evaluations were the last to use (it stayed, unreadable, only for their sake). Only the
 * suites involved are looked at, never every evaluation in the deployment.
 */
async function deleteSuitesNoOneNeeds(projectId: string, judgedOn: string[]): Promise<void> {
  const candidates = await Suite.find({ $or: [{ projectId }, { _id: { $in: judgedOn } }] }).select('_id projectId');
  if (candidates.length === 0) return;
  const stillUsed = new Set(
    await Evaluation.distinct('suite.id', { 'suite.id': { $in: candidates.map((suite) => suite._id.toString()) } })
  );
  const owners = [
    ...new Set(candidates.map((suite) => suite.projectId).filter((id) => id !== projectId && isValidObjectId(id)))
  ];
  const living = new Set(
    (await Project.find({ _id: { $in: owners } }).select('_id')).map((owner) => owner._id.toString())
  );
  const unneeded = candidates.filter(
    (suite) => !stillUsed.has(suite._id.toString()) && (suite.projectId === projectId || !living.has(suite.projectId))
  );
  await Suite.deleteMany({ _id: { $in: unneeded.map((suite) => suite._id) } });
}

/**
 * Delete a project for good: every training in it (trashed on their own or
 * not), its evaluations, comparisons, findings and configs, then the project.
 *
 * Its suites go too, unless another project still has evaluations on one: those
 * results keep the protocol they were judged on, and the suite stays (unreadable,
 * since its project is gone) until they are purged themselves.
 */
export async function purgeProject(project: IProject): Promise<void> {
  const projectId = project._id.toString();
  // Keep names from being reassigned after their URLs have been used, including legacy suites.
  // Resolve conflicting historical ownership before any destructive work on this project.
  const slugs = await Suite.distinct('slug', { projectId });
  for (const slug of slugs) await reserveSuiteSlug(slug, projectId);
  const trainings = await Training.find({ projectId }).select('_id');
  await purgeTrainings(trainings.map((training) => training._id.toString()));
  const judgedOn = (await Evaluation.distinct('suite.id', { projectId })).filter((id): id is string =>
    isValidObjectId(id)
  );
  const evaluationIds = (await Evaluation.find({ projectId }).select('_id').lean()).map((evaluation) =>
    String(evaluation._id)
  );
  await purgeJudgePairs(evaluationIds);
  await Evaluation.deleteMany({ projectId });
  await deleteSuitesNoOneNeeds(projectId, judgedOn);
  await Comparison.deleteMany({ projectId });
  await Finding.deleteMany({ projectId });
  await Config.deleteMany({ projectId });
  await Project.deleteOne({ _id: project._id });
  invalidatePublic();
}

/**
 * The sweeper's run: delete projects, trainings, evaluations and papers trashed more than
 * `TRASH_DAYS` ago. A training in a trashed project waits for its project.
 * Idempotent, so a missed or repeated run does no harm.
 */
export async function purgeExpiredTrash(
  now = new Date()
): Promise<{ projects: number; trainings: number; evaluations: number; papers: number }> {
  const cutoff = trashCutoff(now);
  const found = await Project.find({ trashedAt: { $lte: cutoff } });
  // One project that cannot be purged (a suite name with conflicting past owners) must not stop the sweep: it is
  // retried on the next run, and every other project, run and evaluation is still purged on schedule.
  const projects: IProject[] = [];
  for (const project of found) {
    try {
      await purgeProject(project);
      projects.push(project);
    } catch (error) {
      logger.error('Could not purge a trashed project; it stays in the trash', {
        projectId: project._id.toString(),
        error: errorMessage(error)
      });
    }
  }

  const trashedProjectIds = (await Project.find({ trashedAt: { $ne: null } }).select('_id')).map((project) =>
    project._id.toString()
  );
  const trainings = await Training.find({ deletedAt: { $lte: cutoff }, projectId: { $nin: trashedProjectIds } }).select(
    '_id'
  );
  await purgeTrainings(trainings.map((training) => training._id.toString()));

  // An evaluation in the trash is purged on the same schedule as a run, with its (possibly large) results.
  const expiredEvaluations = (
    await Evaluation.find({ deletedAt: { $lte: cutoff } })
      .select('_id')
      .lean()
  ).map((evaluation) => String(evaluation._id));
  await purgeJudgePairs(expiredEvaluations);
  const evaluations = (await Evaluation.deleteMany({ deletedAt: { $lte: cutoff } })).deletedCount ?? 0;
  if (evaluations > 0) invalidatePublic();

  // A paper is an address card, plus the PDF and text read from it: those go first, so none is left with no owner.
  const expiredPapers = await Paper.find({ trashedAt: { $lte: cutoff } })
    .select('_id')
    .lean();
  for (const { _id } of expiredPapers) await forgetPaperDocument(String(_id));
  const papers = (await Paper.deleteMany({ trashedAt: { $lte: cutoff } })).deletedCount ?? 0;

  if (projects.length + trainings.length + evaluations + papers > 0) {
    logger.info('Purged expired items from the trash', {
      projects: projects.length,
      trainings: trainings.length,
      evaluations,
      papers
    });
  }
  return { projects: projects.length, trainings: trainings.length, evaluations, papers };
}
