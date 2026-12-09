import express from 'express';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { z } from 'zod';
import { created, handler, noContent, paginationOf, respond } from '../../http/handler';
import { errorHandler } from '../../middleware/errorHandler';
import { validateRequest } from '../../middleware/validate';
import { NotFoundError } from '../../errors/HttpError';

const query = z.object({ page: z.coerce.number().int().default(1) });
// Not idempotent: parsing its own output again would fail.
const params = z.object({ ids: z.string().transform((v) => v.split(',')) });

const app = express();
app.use(express.json());
app.get(
  '/list',
  handler({ query }, ({ query }) => ({ page: query.page }))
);
app.post(
  '/make',
  handler({ body: z.object({ name: z.string() }) }, ({ body }) => created({ name: body.name }, 'Made'))
);
app.get(
  '/said',
  handler({}, () => respond({ a: 1 }, { message: 'Said' }))
);
app.delete(
  '/gone',
  handler({}, () => noContent())
);
app.get(
  '/nothing',
  handler({}, () => undefined)
);
app.get(
  '/null',
  handler({}, () => null)
);
app.get(
  '/missing',
  handler({}, async () => {
    throw new NotFoundError('No such thing');
  })
);
app.get(
  '/stream',
  handler({}, ({ res }) => {
    res.send('raw');
    return 'ignored';
  })
);
app.get(
  '/checked/:ids',
  validateRequest({ params }),
  handler({ params }, ({ params }) => params.ids)
);
app.use(errorHandler);

let server: Server;
let base: string;
beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

const call = async (path: string, init?: RequestInit) => {
  const response = await fetch(base + path, init);
  const text = await response.text();
  return { status: response.status, body: text.startsWith('{') ? JSON.parse(text) : text };
};

describe('handler', () => {
  it('types and fills the query, and wraps plain data', async () => {
    expect(await call('/list')).toEqual({ status: 200, body: { success: true, data: { page: 1 } } });
  });

  it('refuses input its schema refuses, naming the field', async () => {
    const { status, body } = await call('/make', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}'
    });
    expect(status).toBe(400);
    expect(body.message).toContain('name:');
  });

  it('answers 201 with a message', async () => {
    expect(
      await call('/make', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"name":"n"}' })
    ).toEqual({ status: 201, body: { success: true, message: 'Made', data: { name: 'n' } } });
    expect((await call('/said')).body).toEqual({ success: true, message: 'Said', data: { a: 1 } });
  });

  it('answers 204, an empty success and a null', async () => {
    expect(await call('/gone', { method: 'DELETE' })).toEqual({ status: 204, body: '' });
    expect((await call('/nothing')).body).toEqual({ success: true });
    expect((await call('/null')).body).toEqual({ success: true, data: null });
  });

  it('passes thrown errors to the error handler', async () => {
    expect((await call('/missing')).status).toBe(404);
  });

  it('leaves a reply the function wrote itself alone', async () => {
    expect((await call('/stream')).body).toBe('raw');
  });

  it('does not parse again what validateRequest already parsed', async () => {
    expect((await call('/checked/a,b')).body.data).toEqual(['a', 'b']);
  });

  it('carries its schemas for the docs test', () => {
    expect(handler({ query }, () => null).requestSchemas).toEqual({ query });
  });
});

describe('paginationOf', () => {
  it('counts the pages', () => {
    expect(paginationOf({ page: 2, limit: 10, total: 21 })).toEqual({ page: 2, limit: 10, total: 21, pages: 3 });
    expect(paginationOf({ page: 1, limit: 10, total: 0 }).pages).toBe(0);
  });
});
