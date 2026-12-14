import { randomUUID } from 'node:crypto';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  createFileServiceClient,
  fileServiceUrl,
  getUploadPolicy,
  type Caller,
  type z
} from '@visin/backend-core';
import { Message } from '../models/Message';
import { attachmentRefSchema, MAX_ATTACHMENTS, MAX_ATTACHMENT_BYTES } from '../validation/attachmentSchemas';
import { authorize, historyFilter } from './access';

/**
 * Files in messages.
 *
 * Nothing passes through chat-service: the browser uploads straight to file-service with a signed address minted here,
 * and a message names the file. What may be uploaded is file-service's own allowlist (images, MP4 and MOV video, PDF,
 * zip, tar and gzip), checked by name and type before an address is minted and by content when the upload completes.
 * A file lives under its conversation's own folder, so a message can only ever name a file made for that conversation.
 * Downloads are signed on request, after checking that the file belongs to a message this person may read.
 */
export type AttachmentKind = 'image' | 'video' | 'audio' | 'file';

export interface Attachment {
  fileId: string;
  name: string;
  mime: string;
  size: number;
  kind: AttachmentKind;
  transcript?: string;
  captions?: { language: string; webVtt: string };
  describedVideoId?: string;
}

/** File sharing is standard; startup validates the connection. Retain a defensive check for embedded/test apps. */
export function attachmentsEnabled(): boolean {
  if (!process.env.FILE_SERVICE_API_KEY) return false;
  try {
    fileServiceUrl();
    return true;
  } catch {
    return false;
  }
}

const files = createFileServiceClient();

const folder = (conversationId: string) => `chat/${conversationId}/`;

const KINDS: Record<string, AttachmentKind> = {
  png: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  mp4: 'video',
  mov: 'video',
  weba: 'audio',
  ogg: 'audio',
  m4a: 'audio'
};

/** What a file is, from its name and type, or why it cannot be sent. Model checkpoints are not for chat. */
export function classify(name: string, mime: string): { extension: string; kind: AttachmentKind } {
  const policy = getUploadPolicy(name, mime);
  if (policy.format === 'pth' || policy.format === 'onnx')
    throw new BadRequestError('Model files are not sent in chat');
  return { extension: name.split('.').pop()!.toLowerCase(), kind: KINDS[policy.format] ?? 'file' };
}

const requireEnabled = () => {
  if (!attachmentsEnabled()) throw new NotFoundError('Files are not set up on this server');
};

export async function reserveUpload(
  caller: Caller,
  conversationId: string,
  input: { name: string; mime: string; size: number }
) {
  requireEnabled();
  const conversation = await authorize(caller, conversationId, true);
  const { extension } = classify(input.name, input.mime);
  const fileId = `${folder(conversation.id)}${randomUUID()}.${extension}`;
  const { url } = await files.getUploadUrl(fileId, {
    mimetype: input.mime,
    maxBytes: Math.min(input.size, MAX_ATTACHMENT_BYTES),
    expiresInMinutes: 15
  });
  return { fileId, uploadUrl: url };
}

/**
 * The files a message names, checked and described from what is stored, not from what the browser said: each is under
 * this conversation's folder, has finished uploading, is of an allowed type, and is within the size limit. Used once, by
 * the one message that sends it.
 */
export async function verifyAttachments(
  conversationId: string,
  _kind: string,
  refs: z.infer<typeof attachmentRefSchema>[]
): Promise<Attachment[]> {
  if (refs.length === 0) return [];
  requireEnabled();
  if (refs.length > MAX_ATTACHMENTS) throw new BadRequestError(`A message carries at most ${MAX_ATTACHMENTS} files`);
  if (new Set(refs.map((ref) => ref.fileId)).size !== refs.length)
    throw new BadRequestError('The same file is attached twice');
  const verified: Attachment[] = [];
  for (const ref of refs) {
    // The id goes into a URL to file-service, where `%2e%2e` or a tab between two dots would also climb out of the folder.
    if (!ref.fileId.startsWith(folder(conversationId)) || ref.fileId.includes('..') || !/^[\w./-]+$/.test(ref.fileId))
      throw new ForbiddenError('That file was not uploaded to this conversation');
    const { kind: fileKind } = classify(ref.name, ref.mime);
    if (ref.transcript && fileKind !== 'audio' && fileKind !== 'video') {
      throw new BadRequestError('Transcripts are available for audio and video attachments');
    }
    if ((ref.captions || ref.describedVideoId) && fileKind !== 'video') {
      throw new BadRequestError('Captions and audio-described versions are available for video attachments');
    }
    // File-service has no file until its upload has finished.
    const size = (await files.getMetadata(ref.fileId))?.size;
    if (size === undefined) throw new ConflictError(`${ref.name} has not finished uploading`);
    if (size > MAX_ATTACHMENT_BYTES)
      throw new BadRequestError(`${ref.name} is larger than ${MAX_ATTACHMENT_BYTES / 1024 ** 2} MB`);
    // A file can be put in more than one message only by naming it twice; one message owns it.
    if (await Message.exists({ 'attachments.fileId': ref.fileId }))
      throw new ConflictError(`${ref.name} was already sent`);
    verified.push({
      fileId: ref.fileId,
      name: ref.name,
      mime: ref.mime,
      size,
      kind: fileKind,
      ...(ref.transcript && { transcript: ref.transcript }),
      ...(ref.captions && { captions: ref.captions }),
      ...(ref.describedVideoId && { describedVideoId: ref.describedVideoId })
    });
  }
  const described = new Set<string>();
  for (const { fileId, describedVideoId } of verified) {
    if (!describedVideoId) continue;
    const version = verified.find((attachment) => attachment.fileId === describedVideoId);
    if (
      version?.kind !== 'video' ||
      version.fileId === fileId ||
      version.describedVideoId ||
      described.has(version.fileId)
    ) {
      throw new BadRequestError('Choose a separate audio-described video attachment from the same message');
    }
    described.add(version.fileId);
  }
  return verified;
}

/**
 * Signed addresses to read files, for the ones that belong to messages this person can see in this conversation. A
 * file that does not (another conversation's, a room's from before they joined) is left out, as if it did not exist.
 */
export async function downloadUrls(caller: Caller, conversationId: string, fileIds: string[]) {
  requireEnabled();
  const conversation = await authorize(caller, conversationId);
  const wanted = [...new Set(fileIds)].filter((id) => id.startsWith(folder(conversation.id)));
  if (wanted.length === 0) return { urls: {}, expiresMs: Date.now() };
  const messages = await Message.find({
    conversationId: conversation.id,
    $and: [historyFilter(conversation, caller.id), { 'attachments.fileId': { $in: wanted } }]
  })
    .select('attachments.fileId')
    .lean();
  const allowed = new Set(messages.flatMap((message) => (message.attachments ?? []).map((a) => a.fileId)));
  const ids = wanted.filter((id) => allowed.has(id));
  if (ids.length === 0) return { urls: {}, expiresMs: Date.now() };
  return files.getDownloadUrls(ids, 60);
}

/** A short line for what a message carries, where there is no text: for a notification or a list. */
export function attachmentSummary(attachments: { kind?: string | null }[] | undefined): string {
  const files = attachments ?? [];
  if (files.length === 0) return '';
  if (files.length === 1)
    return files[0].kind === 'image'
      ? 'Sent a photo'
      : files[0].kind === 'video'
        ? 'Sent a video'
        : files[0].kind === 'audio'
          ? 'Sent a voice message'
          : 'Sent a file';
  return `Sent ${files.length} files`;
}
