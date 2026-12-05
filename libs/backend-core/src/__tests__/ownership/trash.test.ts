import { describe, expect, it } from 'vitest';
import { TRASH_DAYS, trashCutoff, trashPurgeAt } from '../../ownership/trash';

describe('trash retention', () => {
  const trashedAt = new Date('2026-01-01T00:00:00Z');

  it('is due exactly when the retention period has passed', () => {
    const due = trashPurgeAt(trashedAt);
    expect(due.getTime() - trashedAt.getTime()).toBe(TRASH_DAYS * 24 * 60 * 60 * 1000);
    expect(trashCutoff(due)).toEqual(trashedAt);
  });

  it('counts back from now when no time is given', () => {
    expect(trashCutoff().getTime()).toBeLessThan(Date.now());
  });
});
