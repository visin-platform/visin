import express, { type Response } from 'express';
import { vi, type Mock } from 'vitest';
import type { AddressInfo } from 'net';
import { ok, reply, routeParam } from '../../http/respond';

it('answers with the success envelope, at the status asked for, and reads a route parameter', async () => {
  const app = express();
  app.get('/things/:id', (req, res) => ok(res, { id: routeParam(req) }));
  app.post('/things/:name', (req, res) => ok(res, routeParam(req, 'name'), 201));
  app.delete('/things', (_req, res) => ok(res));
  app.get('/nothing', (_req, res) => ok(res, null));
  app.get('/optional', (req, res) => ok(res, routeParam(req) === undefined));
  const server = app.listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const answer = async (path: string, method = 'GET') => {
    const response = await fetch(`${base}${path}`, { method });
    return [response.status, await response.json()];
  };

  try {
    expect(await answer('/things/a1')).toEqual([200, { success: true, data: { id: 'a1' } }]);
    expect(await answer('/things/lamp', 'POST')).toEqual([201, { success: true, data: 'lamp' }]);
    expect(await answer('/things', 'DELETE')).toStrictEqual([200, { success: true }]);
    expect(await answer('/nothing')).toEqual([200, { success: true, data: null }]);
    // A handler shared with a route that has no id must see none, not the text "undefined".
    expect(await answer('/optional')).toEqual([200, { success: true, data: true }]);
  } finally {
    server.close();
  }
});

describe('reply', () => {
  const response = () => {
    const res = { status: vi.fn(), json: vi.fn() };
    res.status.mockReturnValue(res);
    return res as unknown as Response & { status: Mock; json: Mock };
  };

  it('puts fields beside success, on a 200 without setting a status', () => {
    const res = response();
    reply(res, { message: 'Done', token: 't' });
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Done', token: 't' });
  });

  it('says it failed on a refusal', () => {
    const res = response();
    reply(res, { message: 'Too many' }, 429);
    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: 'Too many' });
  });
});
