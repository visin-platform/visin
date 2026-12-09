import { describe, it, expect } from 'vitest';
import { createAppQueryClient } from './query';

describe('createAppQueryClient', () => {
  it('starts from the shared defaults', () => {
    expect(createAppQueryClient().getDefaultOptions().queries).toEqual({
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30_000
    });
  });

  it('lets a front change one of them', () => {
    expect(createAppQueryClient({ staleTime: 0 }).getDefaultOptions().queries).toMatchObject({
      retry: 1,
      staleTime: 0
    });
  });
});
