import { Conversation } from '../../models/ChatConversation';
import { AssistantRun } from '../../models/AssistantRun';
import { releaseLock, takeLock } from '../../models/AssistantLock';

/** Queued runs looked at per claim, so one busy conversation cannot hold up the rest. */
const CLAIM_CANDIDATES = 20;
export const LEASE_MS = 300000;
/**
 * The oldest queued run whose conversation is free. A database lock per conversation
 * keeps its turns in order and never overlapping, even with several workers; a
 * conversation whose oldest run cannot be taken is skipped as a whole, never overtaken.
 */
export async function claim() {
  const candidates = await AssistantRun.find({ state: { $in: ['queued', 'screen_queued'] } })
    .sort({ createdAt: 1 })
    .limit(CLAIM_CANDIDATES);
  const skipped = new Set<string>();
  for (const next of candidates) {
    if (skipped.has(next.conversationId)) continue;
    skipped.add(next.conversationId);
    if (!(await takeLock(next.conversationId, next.id, LEASE_MS))) continue;
    const conversation = await Conversation.findOne({ _id: next.conversationId, deletedAt: null });
    if (!conversation) {
      // The chat is gone, so the question will never be answered: it is closed now. Left queued, it would stay among
      // the oldest candidates for good, and enough of them would stop every other question being claimed.
      await AssistantRun.updateOne(
        { _id: next.id, state: next.state },
        { $set: { state: 'cancelled', activity: 'Cancelled', finishedAt: new Date() } }
      );
      await releaseLock(next.conversationId, next.id);
      continue;
    }
    const run = await AssistantRun.findOneAndUpdate(
      { _id: next.id, state: next.state },
      { $set: { state: 'running', leaseUntil: new Date(Date.now() + LEASE_MS) }, $inc: { attempt: 1 } },
      { returnDocument: 'after' }
    );
    if (run) return { run, conversation };
    await releaseLock(conversation.id, next.id);
  }
  return undefined;
}
export type Claimed = NonNullable<Awaited<ReturnType<typeof claim>>>;
