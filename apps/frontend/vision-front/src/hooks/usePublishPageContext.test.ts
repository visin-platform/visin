import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePublishPageContext, type PageChatContext } from './usePublishPageContext';

const published = () => (window as Window & { __visinPageContext?: PageChatContext }).__visinPageContext;

afterEach(() => {
  delete (window as Window & { __visinPageContext?: PageChatContext }).__visinPageContext;
});

describe('usePublishPageContext', () => {
  it('publishes what the page is about, once per page rather than per render, and withdraws it on leaving', () => {
    const heard = vi.fn();
    window.addEventListener('visin:page-context', heard);
    const context = { projectId: 'p1', trainingIds: ['t1'], title: 'Base model' };
    const page = renderHook(({ value }) => usePublishPageContext(value), { initialProps: { value: context } });
    expect(published()).toEqual(context);
    page.rerender({ value: { ...context } });
    expect(heard).toHaveBeenCalledTimes(1);
    page.unmount();
    expect(published()).toBeUndefined();
    expect((heard.mock.calls.at(-1)![0] as CustomEvent).detail).toBeNull();
    window.removeEventListener('visin:page-context', heard);
  });

  it("leaves the next page's context in place", () => {
    const first = renderHook(() => usePublishPageContext({ projectId: 'p1', trainingIds: [], title: 'One' }));
    renderHook(() => usePublishPageContext({ projectId: 'p2', trainingIds: [], title: 'Two' }));
    first.unmount();
    expect(published()?.projectId).toBe('p2');
  });

  it('publishes nothing before the page knows its project', () => {
    renderHook(() => usePublishPageContext(undefined));
    expect(published()).toBeUndefined();
  });
});
