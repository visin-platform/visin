import { describe, it, expect, vi } from 'vitest';

vi.mock('../config/ConfigProvider', () => ({
  getGlobalConfig: () => ({ ASSISTANT_PUBLIC_URL: 'http://assistant-api.test/' })
}));

import { analystService } from './analystService';

describe('analystService', () => {
  it("asks assistant-service's chat API, whatever trailing slash the address has", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true, data: {} })));
    vi.stubGlobal('fetch', fetchMock);

    await analystService.capabilities();

    expect(fetchMock.mock.calls[0][0]).toBe('http://assistant-api.test/api/assistant/capabilities');
  });
});
