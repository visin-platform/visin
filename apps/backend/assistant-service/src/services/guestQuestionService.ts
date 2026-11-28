import { ServiceUnavailableError, ForbiddenError } from '@visin/backend-core';
import { GuestRun } from '../models/GuestRun';
import { guestQuestionSchema } from '../validation/guestSchemas';
import { parsed } from '../validation/parse';
import { effectivePolicy } from './adminPolicy';
import { FRAME_TOKENS_PER_ROUND } from './analysisLimits';
import { platformAssistantPublic } from './assistantProfiles';
import {
  guestBotCheckRequired,
  guestConfigured,
  guestDenialReason,
  guestHash,
  networkPrefix,
  nextGuestReset,
  reserveGuest,
  type GuestDenial
} from './guestAdmission';
import { publicProject } from './guestContext';
import { GUEST_FRAMES, linkedPage } from './guestRun';
import { assertPublicPaper, guestRequestBytes, guestRequests, guestToolLimits } from './guestTools';
import {
  GUEST_INTERRUPTED,
  GUEST_PATIENCE_MS,
  gatherGuest,
  guestOutputTokens,
  guestSystemFor,
  runProjects,
  type GuestPlan
} from './guestTurn';
import { resolveProviderKey } from './keys';
import { assistantSettings, modelFor } from './settings';
import { priceSnapshot } from './usage';
import { verifyChallenge } from './guestVerification';
import { notify } from './wakeBus';

/** What a visitor without an account can ask Vivi, and what that costs. */

type Policy = Awaited<ReturnType<typeof effectivePolicy>>;
const guestOpen = (policy: Policy) => policy.enabled && policy.guestEnabled && guestConfigured();

/** Guest Vivi is switched on and configured, or the visitor is told it is not available. */
export async function assertGuestAvailable(): Promise<void> {
  const policy = await effectivePolicy();
  if (!guestOpen(policy)) throw new ServiceUnavailableError('Guest Vivi is not available');
}

export async function guestCapabilities() {
  const [policy, assistant] = await Promise.all([effectivePolicy(), platformAssistantPublic()]);
  return {
    enabled: guestOpen(policy),
    botCheckRequired: guestBotCheckRequired(),
    siteKey: guestBotCheckRequired() ? process.env.TURNSTILE_SITE_KEY || '' : '',
    sessionDailyLimit: policy.guestSessionRequests,
    greeting: policy.guestGreeting,
    examples: policy.guestExamples,
    // Who a visitor is talking to: the platform assistant's name and picture, and its page where that is public.
    ...(assistant ? { assistant } : {})
  };
}

/** A visitor's own run, as the page shows it; `null` when it is not theirs, or has expired. */
export async function guestRunView(sessionId: string, runId: string) {
  const run = await GuestRun.findOne({ _id: runId, sessionId, expiresAt: { $gt: new Date() } })
    .select('state answer draft error createdAt queuedAt finishedAt projectId projectIds paperIds')
    .lean();
  if (!run) return null;
  // The page's patience runs from when the question was queued, as the worker's does (it never starts a turn that
  // could not finish inside it).
  const since = run.queuedAt ?? run.createdAt;
  if (['admitting', 'running'].includes(run.state) && since && since.getTime() < Date.now() - GUEST_PATIENCE_MS) {
    await GuestRun.updateOne(
      { _id: runId, state: { $in: ['admitting', 'running'] } },
      {
        $set: {
          state: 'failed',
          error: GUEST_INTERRUPTED,
          finishedAt: new Date()
        }
      }
    );
    run.state = 'failed';
    run.error = GUEST_INTERRUPTED;
  }
  // An answer is shown only while every project it was drawn from is still public.
  if (run.state === 'completed') {
    const signal = AbortSignal.timeout(5000);
    await Promise.all([
      ...runProjects(run).map((projectId) => publicProject(projectId, signal)),
      ...(run.paperIds ?? []).map((paperId) => assertPublicPaper(paperId, signal))
    ]);
  }
  // A preview is of a run still being written; what a finished run shows is its answer.
  const { projectIds: _ids, paperIds: _papers, draft, ...rest } = run;
  return { ...rest, ...(run.state === 'running' && draft ? { draft } : {}) };
}

/**
 * Who is asking: the session, the address they come from, and the page they asked on. The address and the page are
 * read only where the original route read them, so a request refused for another reason first is refused for that.
 */
export interface GuestAsker {
  sessionId: string | null;
  ip: string;
  origin: string;
}

/** `accepted` is answered 202 with `data`; `denied` is answered 429, with the page told when to try again. */
export type GuestSubmission =
  | { kind: 'accepted'; data: Record<string, unknown> }
  | { kind: 'denied'; retryAfter: number; reason: GuestDenial; resetAt: string };

/**
 * Takes a visitor's question: checks it, reserves what it could cost against the guest allowance, and queues it for
 * the worker. Checked in the order visitors have always met: availability, the question, the session, a repeat of
 * the same request, the verification, then the price and the allowance.
 */
export async function submitGuestQuestion(body: unknown, asker: GuestAsker): Promise<GuestSubmission> {
  const policy = await effectivePolicy();
  const settings = await assistantSettings();
  if (!guestOpen(policy) || !settings.enabled || !settings.model)
    throw new ServiceUnavailableError('Guest Vivi is not available');
  const input = parsed(guestQuestionSchema, body);
  const { sessionId } = asker;
  if (!sessionId) throw new ForbiddenError('Start a guest session first');
  const runId = guestHash(`request:${sessionId}:${input.idempotencyKey}`);
  const existing = await GuestRun.findById(runId).lean();
  if (existing) return { kind: 'accepted', data: { runId, state: existing.state } };
  if (guestBotCheckRequired()) {
    if (!input.challengeToken) throw new ForbiddenError('Complete the guest verification again');
    await verifyChallenge(input.challengeToken, new URL(asker.origin).hostname);
  }
  const guestModel = modelFor(settings, 'guest');
  const price = await priceSnapshot(settings.provider, guestModel);
  if (!price || price.currency !== 'USD')
    throw new ServiceUnavailableError('Guest model requires configured USD pricing');
  // A token per request byte is the worst case, so the reservation bounds what the question can cost.
  // Each round of lookups is another request, with everything so far sent again, so the worst case is every request
  // at the most one may carry, each with a full-length answer.
  const lookups = guestToolLimits(policy);
  const requests = guestRequests(lookups);
  const reserveMicros = Math.ceil(
    requests *
      ((guestRequestBytes(lookups, guestOutputTokens(policy.guestAnswerWords)) +
        // Frames a run page's question may attach are billed as input too, and travel with every request.
        (input.trainingId || linkedPage(input.question).trainingId ? GUEST_FRAMES * FRAME_TOKENS_PER_ROUND : 0)) *
        Math.max(
          price.inputPerMillion,
          price.cacheReadPerMillion ?? price.inputPerMillion,
          price.cacheWritePerMillion ?? price.inputPerMillion * 2
        ) +
        guestOutputTokens(policy.guestAnswerWords) * price.outputPerMillion)
  );
  if (!Number.isSafeInteger(reserveMicros) || reserveMicros <= 0)
    throw new ServiceUnavailableError('Guest model cost cannot be bounded');
  const key = await resolveProviderKey(settings.provider);
  if (!key) throw new ServiceUnavailableError('Guest model is not configured');
  // What the worker will answer with: the shape the reservation above bounds, kept with the question.
  const plan: GuestPlan = {
    provider: settings.provider,
    model: guestModel,
    rounds: lookups.rounds,
    words: policy.guestAnswerWords,
    resultBytes: lookups.resultBytes
  };
  const page = { projectId: input.projectId, trainingId: input.trainingId };
  // The question is checked here as the worker will read it (a private page, a context too large are refused now,
  // before anything is reserved), without the frames. The answer is the worker's, a moment later.
  const gathered = await gatherGuest({
    sessionId,
    question: input.question,
    page,
    system: await guestSystemFor(plan),
    signal: AbortSignal.timeout(30000 + policy.guestToolRounds * 10000),
    images: false
  });
  const projectIds = gathered.projects.map((project) => project.id);
  try {
    await GuestRun.create({
      _id: runId,
      sessionId,
      question: input.question,
      projectIds,
      expiresAt: new Date(Date.now() + 86400000)
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return { kind: 'accepted', data: { runId } };
    throw error;
  }
  const network = networkPrefix(asker.ip);
  const admission = await reserveGuest({ runId, sessionId, network, reserveMicros, caps: policy });
  if (!admission) {
    await GuestRun.updateOne(
      { _id: runId },
      {
        $set: {
          state: 'failed',
          error: 'Guest allowance or shared capacity is currently unavailable',
          finishedAt: new Date()
        }
      }
    );
    const reason = await guestDenialReason({ sessionId, network, reserveMicros, caps: policy }).catch(
      (): GuestDenial => 'shared'
    );
    const resetAt = nextGuestReset();
    // A quick retry helps only for a burst or a busy moment; a daily allowance returns at the UTC reset.
    const retryAfter =
      reason === 'burst' || reason === 'capacity'
        ? 60
        : Math.max(60, Math.min(3600, Math.ceil((resetAt.getTime() - Date.now()) / 1000)));
    return { kind: 'denied', retryAfter, reason, resetAt: resetAt.toISOString() };
  }
  // Admitted: the worker takes it from here. It is found by its next look, or at once when told (Redis connects the
  // processes; without it the worker's poll is the only thing that wakes it, and is enough).
  await GuestRun.updateOne({ _id: runId }, { $set: { month: admission.month, queuedAt: new Date(), plan, page } });
  notify('worker');
  return { kind: 'accepted', data: { runId, remaining: admission.remaining, resetAt: admission.resetAt } };
}
