import { describe, expect, it } from 'vitest';
import { statusLook } from './statusLook';

describe('statusLook', () => {
  it('shows a silent run as stalled, not pending', () => {
    expect(statusLook('stalled')).toMatchObject({ label: 'Stalled', tone: 'warning' });
  });

  it('keeps the name of a status it does not know', () => {
    expect(statusLook('queued').label).toBe('queued');
  });
});
