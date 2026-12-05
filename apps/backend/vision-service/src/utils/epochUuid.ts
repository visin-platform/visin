import { createHash } from 'crypto';

/** `uuid5(NAMESPACE_DNS, 'epochs.visin')`: the namespace visin-py derives epoch ids in. */
const EPOCH_NAMESPACE = Buffer.from('1d4809b8d4d0542696e02eb320003dbe', 'hex');

/**
 * The id an epoch of a run has when its sender names none: a version 5 UUID of `<training_uuid>:<epoch>`, the same
 * visin-py makes. A retried POST is then refused as a duplicate instead of recording the epoch twice. `sending` is for
 * an epoch sent again after a deletion: from 2 on, the name ends in `#<sending>`, which no first sending's does.
 */
export function epochUuidFor(trainingUuid: string, epoch: number, sending = 1): string {
  const name = sending === 1 ? `${trainingUuid}:${epoch}` : `${trainingUuid}:${epoch}#${sending}`;
  const bytes = createHash('sha1').update(EPOCH_NAMESPACE).update(name).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
