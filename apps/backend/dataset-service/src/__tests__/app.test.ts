import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';

let server: Server;
let base: string;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-jwt_secret';
  process.env.INTERNAL_SERVICE_TOKEN = 'test-internal_service_token';
  process.env.FILE_SERVICE_API_KEY = 'test-file_service_api_key';
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

const status = async (path: string) => (await fetch(base + path, { redirect: 'manual' })).status;

describe('the composed app', () => {
  it('answers its health check, ready or not', async () => {
    expect([200, 503]).toContain(await status('/health'));
  });

  it.each([
    ['/internal/datasets/x', 401],
    ['/nope', 404]
  ])('answers %s with %i', async (path, expected) => {
    expect(await status(path)).toBe(expected);
  });
});
