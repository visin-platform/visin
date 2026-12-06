import { describe, expect, it } from 'vitest';
import { userUpdateSchema } from '../../validation/adminInput';

const edit = { revision: 0, reason: 'Asked by the person' };
const refusal = (body: unknown) => userUpdateSchema.safeParse(body).error?.issues[0].message;

describe('userUpdateSchema', () => {
  it('takes an edit and trims what was typed', () => {
    expect(userUpdateSchema.parse({ ...edit, reason: '  why  ', firstName: ' Ada ', admin: false })).toEqual({
      revision: 0,
      reason: 'why',
      firstName: 'Ada',
      admin: false
    });
  });

  it.each([
    [{ reason: 'why' }, 'Revision required'],
    [{ ...edit, revision: -1 }, 'Revision required'],
    [{ ...edit, reason: '   ' }, 'Invalid text value'],
    [{ ...edit, lastName: 'x'.repeat(101) }, 'Invalid name'],
    [{ ...edit, admin: 'yes' }, 'Invalid admin role'],
    [{ ...edit, status: 'gone' }, 'Invalid status'],
    [{ ...edit, email: 'a@example.com' }, 'Unknown user setting']
  ])('refuses %j', (body, message) => {
    expect(refusal(body)).toBe(message);
  });
});
