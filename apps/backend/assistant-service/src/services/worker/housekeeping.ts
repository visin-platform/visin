import { ackRequest, appendMessage } from '../chatClient';
import { Conversation } from '../../models/ChatConversation';
import { Message } from '../../models/ChatMessage';
import { HttpError, deleteApiKey, logger, errorMessage } from '@visin/backend-core';
import { AssistantRun } from '../../models/AssistantRun';
import { releaseLock } from '../../models/AssistantLock';
import { assistantSettings } from '../settings';
import { runAllowed } from '../sharedAssistants';
import { INTERRUPTED_MESSAGE } from '../failureCode';
import { expireScreenCalls } from '../screen';
import { failStaleGuestRuns } from '../guestTurn';

/** Publishes one finished answer, once: a run whose conversation or question has moved on is let go unpublished. */
async function publish(job: InstanceType<typeof AssistantRun>) {
  const target = await Conversation.findOne({
    _id: job.conversationId,
    deletedAt: null,
    membershipVersion: job.membershipVersion
  });
  const available =
    (await assistantSettings()).enabled &&
    !(await Message.exists({ _id: job.messageId, unsentAt: { $ne: null } })) &&
    (await runAllowed(job.conversationId, job.userId, job.membershipVersion, job.assistantId));
  if (target && available && job.result)
    await appendMessage({
      expectedMembershipVersion: job.membershipVersion ?? undefined,
      conversationId: job.conversationId,
      senderId: job.assistantId ? `assistant:${job.assistantId}` : 'assistant:analyst',
      senderName: job.assistantName || 'Visin analyst',
      kind: 'assistant',
      body: job.result,
      clientId: `assistant:${job.messageId}`,
      replyTo: job.messageId,
      evidence: job.evidence.map((e) => ({ tool: e.tool || '', input: e.input, at: e.at || new Date() })),
      ...(job.thoughts?.length
        ? { thoughts: job.thoughts.map((t) => ({ text: t.text || '', at: t.at || new Date() })) }
        : {})
    });
  await AssistantRun.updateOne({ _id: job.id }, { $set: { published: true }, $unset: { draft: 1 } });
}

/** A refusal from chat that repeating will not change (as opposed to chat being unreachable or slow). */
const refusedForGood = (error: unknown) =>
  error instanceof HttpError && error.statusCode >= 400 && error.statusCode < 500;

export const reason = (error: unknown) => errorMessage(error, 'unknown');

/** What each look does before claiming: expires, publishes and recovers whatever was left unfinished. */
export async function housekeeping() {
  await expireScreenCalls();
  await failStaleGuestRuns();
  // A completed result is an outbox too: retries publish the same message ID after a crash.
  const completed = await AssistantRun.find({ state: 'completed', published: false }).sort({ createdAt: 1 }).limit(50);
  for (const job of completed) {
    try {
      await publish(job);
    } catch (error) {
      // Each answer on its own: one chat will not take, or chat being away, never holds up the others or the
      // claims after this. A refusal for good (the conversation moved on, an answer chat does not accept) is let
      // go, since it would be refused every second forever; anything else is tried again at the next look.
      const final = refusedForGood(error);
      logger.warn(final ? 'Chat refused an answer; it is not published' : 'Could not publish an answer yet', {
        runId: job.id,
        error: reason(error)
      });
      if (final) await AssistantRun.updateOne({ _id: job.id }, { $set: { published: true }, $unset: { draft: 1 } });
      // Chat is away or slow: the rest would most likely wait out the same timeout, one after another, while no
      // question is claimed. They go at the next look.
      else break;
    }
  }
  const expired = await AssistantRun.find({ state: 'running', leaseUntil: { $lt: new Date() } });
  for (const run of expired) {
    if (run.keyId) await deleteApiKey(run.userId, run.keyId);
    await AssistantRun.updateOne(
      { _id: run.id, state: 'running', leaseUntil: { $lt: new Date() } },
      {
        $set: {
          state: 'failed',
          error: INTERRUPTED_MESSAGE,
          failureCode: 'interrupted',
          finishedAt: new Date()
        },
        $unset: { draft: 1 }
      }
    );
    // The run is over, so its conversation need not wait out the rest of the lock.
    await releaseLock(run.conversationId, run.id);
  }
  // Message-level outbox: saving a question is sufficient to recover queue creation.
  const pending = await Message.find({
    $or: [{ assistantRequest: { $exists: true } }, { screenRequest: { $exists: true } }],
    assistantCancelled: false
  })
    .select('+assistantRequest +screenRequest')
    .sort({ createdAt: 1 })
    .limit(200);
  const configured = pending.length ? await assistantSettings() : undefined;
  for (const message of pending) {
    const request = message.screenRequest ?? message.assistantRequest;
    if (!request?.userId || !request.email || !request.name) continue;
    await AssistantRun.updateOne(
      { messageId: message.id },
      {
        $setOnInsert: {
          userId: request.userId,
          email: request.email,
          name: request.name,
          assistantId: request.assistantId,
          assistantName: request.assistantName,
          personality: request.personality,
          membershipVersion: request.membershipVersion,
          ...(request.screen?.tabId ? { screen: request.screen } : {}),
          conversationId: message.conversationId,
          messageId: message.id,
          provider: configured?.provider,
          model: configured?.model,
          state: request.screen?.tabId ? 'screen_queued' : 'queued'
        }
      },
      { upsert: true }
    );
    // The run exists, so an ack that does not reach chat is harmless: the upsert above is a no-op next time. Chat
    // being away is not waited out once per message: the rest are acknowledged at a later look.
    try {
      await ackRequest(message.id);
    } catch (error) {
      logger.warn('Could not acknowledge a question yet', { messageId: message.id, error: reason(error) });
      break;
    }
  }
}
