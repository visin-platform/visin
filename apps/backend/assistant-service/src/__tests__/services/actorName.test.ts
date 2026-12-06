import type { Request } from 'express';
import { actorName } from '../../utils/request';

const asking = (user: { name?: string; email?: string }) => ({ user: { id: 'u1', ...user } }) as unknown as Request;

it('calls a person by their name, else the start of their email, else "You"', () => {
  expect(actorName(asking({ name: 'Alice', email: 'a@example.test' }))).toBe('Alice');
  expect(actorName(asking({ email: 'alice@example.test' }))).toBe('alice');
  expect(actorName(asking({}))).toBe('You');
});
