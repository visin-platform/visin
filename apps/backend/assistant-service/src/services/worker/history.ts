import { Message } from '../../models/ChatMessage';
import { IMAGE_ONLY_QUESTION, type ImageRef } from '../imageInput';
import { type Claimed } from './claim';

/** A person's message as the turn read it. */
type Question = Awaited<ReturnType<typeof Message.find>>[number];

/**
 * What an earlier question was about, told to the model beside it: in one long chat the person asks about different
 * projects, and an answer must not be read as being about the project of the next question. Data, like the rest.
 */
function aboutOf(question: {
  context?: {
    projectName?: string | null;
    trainingLabels?: { name?: string | null }[];
    paperTitle?: string | null;
    projectId?: string | null;
    paperId?: string | null;
  } | null;
}) {
  const about = question.context;
  if (!about || (!about.projectId && !about.paperId)) return {};
  return {
    about: {
      ...(about.projectId ? { project: about.projectName || about.projectId } : {}),
      ...(about.trainingLabels?.length ? { runs: about.trainingLabels.map((run) => run.name).filter(Boolean) } : {}),
      ...(about.paperId ? { paper: about.paperTitle || about.paperId } : {})
    }
  };
}

/**
 * What the model is told of the conversation, up to the question that asked: in a private chat its turns, in a shared
 * one a single message holding the transcript as data. `questions` is newest first and is put in order here.
 */
export async function turnHistory({
  conversation,
  questions,
  trigger,
  asker,
  imageRefs,
  imageCount,
  historyAfter
}: {
  conversation: Claimed['conversation'];
  questions: Question[];
  trigger: Question;
  asker: string;
  imageRefs: Map<string, ImageRef[]>;
  imageCount: number;
  historyAfter: number;
}) {
  const replies = await Message.find({
    conversationId: conversation.id,
    kind: 'assistant',
    replyTo: { $in: questions.map((q) => q.id) }
  });
  // A question posted while a previous answer is running still sees that answer
  // when its own turn starts, even though the answer's sequence is newer.
  const privateHistory = questions.reverse().flatMap((question) => {
    const reply = replies.find((r) => r.replyTo === question.id);
    return [
      {
        role: 'user' as const,
        imageRefs: imageRefs.get(question.id),
        content: question.attachments?.length
          ? JSON.stringify({
              ...aboutOf(question),
              question:
                question.body ||
                ((imageRefs.get(question.id)?.length ?? 0) > 0
                  ? IMAGE_ONLY_QUESTION
                  : 'What can you tell me about these attachments?'),
              ...(question.quote ? { quote: question.quote } : {}),
              attachments: question.attachments.map(({ fileId, name, mime, size }) => ({
                name,
                mime,
                size,
                contentAvailable: imageRefs.get(question.id)?.some((file) => file.fileId === fileId) ?? false
              }))
            })
          : question.quote
            ? JSON.stringify({ ...aboutOf(question), quote: question.quote, question: question.body })
            : question.context?.projectId || question.context?.paperId
              ? JSON.stringify({ ...aboutOf(question), question: question.body })
              : question.body
      },
      ...(reply ? [{ role: 'assistant' as const, content: reply.body }] : [])
    ];
  });
  // Shared history is data, labelled by author; only the triggering person invokes the assistant.
  const transcript = questions
    .filter((q) => q.id !== trigger.id)
    .flatMap((q) => [
      { speaker: q.senderName, kind: q.kind, body: q.body },
      ...replies
        .filter((reply) => reply.replyTo === q.id && reply.seq > historyAfter)
        .map((reply) => ({ speaker: reply.senderName, kind: reply.kind, body: reply.body }))
    ]);
  const sharedText = () =>
    JSON.stringify({
      transcript,
      asker,
      question: trigger.body || (imageCount ? IMAGE_ONLY_QUESTION : ''),
      ...(trigger.attachments?.length
        ? {
            attachments: trigger.attachments.map(({ name, mime }) => ({
              name,
              mime,
              contentAvailable: mime.startsWith('image/')
            }))
          }
        : {}),
      ...(trigger.quote ? { quote: trigger.quote } : {})
    });
  while (transcript.length && sharedText().length > 11000) transcript.shift();
  return conversation.kind === 'assistant'
    ? privateHistory
    : [{ role: 'user' as const, content: sharedText(), imageRefs: imageRefs.get(trigger.id) }];
}
