import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useAnalystCapabilities } from './hooks';
import type { AnalystService } from './service';

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe('useAnalystCapabilities', () => {
  const service = (capabilities = vi.fn().mockResolvedValue({ canConfigure: true })) =>
    ({ capabilities }) as unknown as AnalystService;

  it('asks once there is someone signed in and a service to ask', async () => {
    const asked = service();
    const { result } = renderHook(() => useAnalystCapabilities(asked, { userId: 'u1', configured: true }), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual({ canConfigure: true }));
  });

  it.each([
    ['nobody is signed in', { userId: undefined, configured: true }],
    ['there is no service', { userId: 'u1', configured: false }]
  ])('asks nothing while %s', (_, who) => {
    const asked = service();
    renderHook(() => useAnalystCapabilities(asked, who), { wrapper });

    expect(asked.capabilities).not.toHaveBeenCalled();
  });
});
