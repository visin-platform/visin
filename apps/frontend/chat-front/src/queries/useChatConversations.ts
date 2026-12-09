import { useCallback, useEffect, useMemo, useState, type SetStateAction } from 'react';
import { QueryClient, useQuery } from '@tanstack/react-query';
import { chatService } from '../services/chatService';

import type { Conversation } from '../types/chat';
import { ANALYST_SETTINGS_EVENT } from '../utils/analystSettingsLink';
import { queryKeys } from './keys';

const NO_CONVERSATIONS: Conversation[] = [];
const NO_GROUPS: { groupId: string; name: string }[] = [];

export function useChatConversations({
  userId,
  isAuthenticated,
  setError
}: {
  userId?: string;
  isAuthenticated: boolean;
  setError: (error: string) => void;
}) {
  // Its own client: this runs above the workspace's query provider. A failed read says so and waits for the next one,
  // and every poll hands out a new list, whether or not anything in it changed.
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, networkMode: 'always', structuralSharing: false } }
      })
  );
  const listKey = useMemo(() => ['chat', 'workspace', userId, 'conversations'] as const, [userId]);
  const list = useQuery(
    {
      queryKey: listKey,
      queryFn: ({ signal }) => chatService.list(signal),
      enabled: isAuthenticated,
      refetchInterval: 10_000
    },
    client
  );
  /** The conversations this person has put away: shown apart, so putting one away is never losing it. */
  const away = useQuery(
    {
      queryKey: queryKeys.chat('workspace', userId, 'hidden'),
      queryFn: ({ signal }) => chatService.listHidden(signal),
      // Read once the list is there, then kept from the list rather than asked for again on every poll.
      enabled: isAuthenticated && list.data !== undefined,
      staleTime: Infinity
    },
    client
  );
  // Groups change rarely and are read once.
  const groups = useQuery(
    {
      queryKey: queryKeys.chat('workspace', userId, 'groups'),
      queryFn: ({ signal }) => chatService.groups(signal),
      enabled: isAuthenticated,
      staleTime: Infinity
    },
    client
  );
  // Whether the analyst answers is read again whenever it may have changed: an administrator turning it on in Account
  // (announced on the page), the page coming back into view, and once a minute, since the shell keeps this chat mounted
  // while other pages are used.
  const capabilities = useQuery(
    {
      queryKey: queryKeys.chat('workspace', userId, 'capabilities'),
      queryFn: ({ signal }) => chatService.capabilities(signal),
      enabled: isAuthenticated,
      refetchInterval: 60_000
    },
    client
  );
  const readCapabilities = capabilities.refetch;

  useEffect(() => {
    if (!isAuthenticated) return;
    const read = () => void readCapabilities();
    const whenVisible = () => {
      if (document.visibilityState === 'visible') read();
    };
    window.addEventListener(ANALYST_SETTINGS_EVENT, read);
    document.addEventListener('visibilitychange', whenVisible);
    return () => {
      window.removeEventListener(ANALYST_SETTINGS_EVENT, read);
      document.removeEventListener('visibilitychange', whenVisible);
    };
  }, [isAuthenticated, userId, readCapabilities]);

  // Another account starts from nothing, and the last one's chats are not kept.
  useEffect(() => {
    client.removeQueries({ predicate: (query) => query.queryKey[2] !== userId });
  }, [client, userId]);

  // The hidden list failing to load is not said: the chats in front of the person are all there.
  const failure = list.error ?? groups.error ?? capabilities.error;
  useEffect(() => {
    if (failure) setError(failure.message);
  }, [failure, setError]);

  const conversations = list.data ?? NO_CONVERSATIONS;
  // Writing in a hidden chat brings it back; it is in the list again and no longer among the hidden.
  const hidden = useMemo(
    () => (away.data ?? NO_CONVERSATIONS).filter((item) => !conversations.some((row) => row._id === item._id)),
    [away.data, conversations]
  );
  const setConversations = useCallback(
    (update: SetStateAction<Conversation[]>) => {
      client.setQueryData<Conversation[]>(listKey, (rows) =>
        typeof update === 'function' ? rows && update(rows) : update
      );
    },
    [client, listKey]
  );
  const { refetch: refetchList } = list;
  const { refetch: refetchHidden } = away;
  const refreshList = useCallback(async () => {
    await refetchList({ throwOnError: true });
  }, [refetchList]);
  const refreshHidden = useCallback(async () => {
    await refetchHidden({ throwOnError: true });
  }, [refetchHidden]);

  return {
    attachmentsAvailable: Boolean(capabilities.data?.attachments),
    assistantModel: capabilities.data?.assistantModel,
    conversations,
    setConversations,
    hidden,
    refreshHidden,
    loaded: list.data !== undefined,
    groups: groups.data ?? NO_GROUPS,
    enabled: capabilities.data?.assistant ?? false,
    sharedAvailable: Boolean(capabilities.data?.sharedAssistant),
    canConfigure: Boolean(capabilities.data?.canConfigure),
    refreshList
  };
}
