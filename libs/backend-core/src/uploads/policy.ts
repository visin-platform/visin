import { BadRequestError } from '../errors/HttpError';

export type UploadFormat =
  | 'zip'
  | 'gzip'
  | 'tar'
  | 'png'
  | 'jpeg'
  | 'gif'
  | 'webp'
  | 'mp4'
  | 'mov'
  | 'pdf'
  | 'weba'
  | 'ogg'
  | 'm4a'
  | 'pth'
  | 'onnx';
export type UploadKind = 'archive' | 'image' | 'visualization' | 'checkpoint';
/** What a trained model's weights are stored as. */
const CHECKPOINT_FORMATS: UploadFormat[] = ['pth', 'onnx'];
export interface UploadPolicy {
  format: UploadFormat;
  maxBytes: number;
}
const MiB = 1024 ** 2;
// Browsers take these from the OS MIME database: Linux reports .tar.gz/.tgz as
// x-compressed-tar and Windows reports .tgz as x-compressed. Content is still
// checked against the format's magic bytes when the upload completes.
const GZIP_MIME = [
  'application/gzip',
  'application/x-gzip',
  'application/x-gzip-compressed',
  'application/x-compressed-tar',
  'application/x-compressed'
];
const formats: Record<string, { format: UploadFormat; mime: string[]; maxBytes: number }> = {
  zip: { format: 'zip', mime: ['application/zip', 'application/x-zip-compressed'], maxBytes: 10 * 1024 ** 3 },
  gz: { format: 'gzip', mime: GZIP_MIME, maxBytes: 10 * 1024 ** 3 },
  tgz: { format: 'gzip', mime: GZIP_MIME, maxBytes: 10 * 1024 ** 3 },
  tar: { format: 'tar', mime: ['application/x-tar', 'application/x-gtar'], maxBytes: 10 * 1024 ** 3 },
  png: { format: 'png', mime: ['image/png'], maxBytes: 50 * MiB },
  jpg: { format: 'jpeg', mime: ['image/jpeg'], maxBytes: 50 * MiB },
  jpeg: { format: 'jpeg', mime: ['image/jpeg'], maxBytes: 50 * MiB },
  gif: { format: 'gif', mime: ['image/gif'], maxBytes: 50 * MiB },
  webp: { format: 'webp', mime: ['image/webp'], maxBytes: 50 * MiB },
  mp4: { format: 'mp4', mime: ['video/mp4'], maxBytes: 1024 * MiB },
  mov: { format: 'mov', mime: ['video/quicktime'], maxBytes: 1024 * MiB },
  weba: { format: 'weba', mime: ['audio/webm'], maxBytes: 50 * MiB },
  ogg: { format: 'ogg', mime: ['audio/ogg'], maxBytes: 50 * MiB },
  m4a: { format: 'm4a', mime: ['audio/mp4', 'audio/x-m4a'], maxBytes: 50 * MiB },
  pdf: { format: 'pdf', mime: ['application/pdf'], maxBytes: 50 * MiB },
  // A service narrows this when it reserves the upload (vision-service allows a checkpoint 4 GiB); this is the most
  // any caller may ask for.
  pth: { format: 'pth', mime: ['application/octet-stream', 'application/x-pytorch'], maxBytes: 10 * 1024 ** 3 },
  onnx: { format: 'onnx', mime: ['application/octet-stream', 'application/onnx'], maxBytes: 10 * 1024 ** 3 }
};

/** Application-owned ceilings; a caller may reserve less, never enlarge these. */
export function getUploadPolicy(
  fileId: string,
  mimetype = 'application/octet-stream',
  kind?: UploadKind
): UploadPolicy {
  const extension = fileId.split('.').pop()!.toLowerCase();
  const policy = Object.hasOwn(formats, extension) ? formats[extension] : undefined;
  if (!policy || (mimetype !== 'application/octet-stream' && !policy.mime.includes(mimetype))) {
    throw new BadRequestError('Unsupported upload type or filename/media type mismatch');
  }
  if (kind === 'archive' && !['zip', 'gzip', 'tar'].includes(policy.format))
    throw new BadRequestError('An archive is required');
  if (kind === 'image' && !['png', 'jpeg', 'gif', 'webp'].includes(policy.format))
    throw new BadRequestError('A raster image is required');
  if (
    kind === 'visualization' &&
    ['zip', 'gzip', 'tar', 'weba', 'ogg', 'm4a', ...CHECKPOINT_FORMATS].includes(policy.format)
  )
    throw new BadRequestError('Unsupported visualization type');
  if (kind === 'checkpoint' && !CHECKPOINT_FORMATS.includes(policy.format))
    throw new BadRequestError('A model checkpoint (.pth or .onnx) is required');
  return { format: policy.format, maxBytes: policy.maxBytes };
}
