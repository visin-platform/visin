import { AssistantRun } from '../models/AssistantRun';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { authorize, historyFilter } from './access';

/** What a conversation's open event stream reads on each poll. */

type AuthorizedConversation = Awaited<ReturnType<typeof authorize>>;

/** The asker's analyst answers still being written, or written but not yet published as a message. */
export const liveDrafts = (conversationId: string, userId: string) =>
  AssistantRun.find({
    conversationId,
    userId,
    $or: [{ state: 'running' }, { state: 'completed', published: false }]
  })
    .select('_id messageId draft')
    .lean();

/** The next messages the viewer may see after `after`, oldest first. */
export const messagesAfter = (
  conversation: AuthorizedConversation,
  conversationId: string,
  userId: string,
  after: number
) =>
  Message.find({
    conversationId,
    $and: [historyFilter(conversation, userId), { seq: { $gt: after } }]
  })
    .sort({ seq: 1 })
    .limit(50);

/** The conversation's reserved audit sequences, page selection and message version, for a poll to check against. */
export const streamState = (conversationId: string) =>
  Conversation.findById(conversationId).select('+membershipEvents trainingIds trainingLabels messageVersion');

/** The edited, unsent, superseded or reacted-to messages the viewer may see. */
export const mutatedMessages = (conversation: AuthorizedConversation, conversationId: string, userId: string) =>
  Message.find({
    conversationId,
    revision: { $gt: 0 },
    ...historyFilter(conversation, userId)
  })
    .select('_id revision unsentAt supersededAt reactions')
    .lean();
