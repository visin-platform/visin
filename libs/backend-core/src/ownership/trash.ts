/** How long something waits in the trash before it is deleted for good. */
export const TRASH_DAYS = 30;

const TRASH_MS = TRASH_DAYS * 24 * 60 * 60 * 1000;

/** Whatever was trashed at or before this has waited long enough. */
export const trashCutoff = (now: Date = new Date()): Date => new Date(now.getTime() - TRASH_MS);

/** When something trashed at `trashedAt` becomes due for deletion. */
export const trashPurgeAt = (trashedAt: Date): Date => new Date(trashedAt.getTime() + TRASH_MS);
