import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { assistantService } from '../services/assistantService';
import type { SharedAssistantChange } from '../types/assistant';
import { queryKeys } from './keys';

/** The person's own assistants and the public ones, which is what they may share into a conversation. */
async function shareable() {
  const [owned, catalog] = await Promise.all([assistantService.list(), assistantService.catalog()]);
  const managed = new Set(owned.map((bot) => bot._id));
  return [
    ...owned,
    ...(Array.isArray(catalog) ? catalog : [])
      .filter((bot) => !managed.has(bot._id))
      .map((bot) => ({ ...bot, personality: '' }))
  ];
}

export function useSharedAssistants(conversationId: string, target: string, onTarget: (id: string) => void) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const key = ['chat', 'shared-assistants', conversationId];
  const settings = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => assistantService.shared(conversationId, signal),
    refetchInterval: 5000,
    retry: false
  });
  const choices = useQuery({
    queryKey: queryKeys.chat('assistants', 'shareable'),
    queryFn: shareable,
    enabled: open,
    retry: false
  });
  const saving = useMutation({
    mutationFn: (body: SharedAssistantChange) => assistantService.updateShared(conversationId, body),
    // A poll still on its way would put back what was there before the change.
    onMutate: () => queryClient.cancelQueries({ queryKey: key }),
    onSuccess: (view) => queryClient.setQueryData(key, view)
  });
  const view = settings.data;
  useEffect(() => {
    if (view && (!view.enabled || !view.bots.some((b) => b.id === target && b.available))) onTarget('');
  }, [view, target, onTarget]);

  const failure = saving.error ?? settings.error ?? choices.error;
  return {
    view,
    open,
    own: choices.data ?? [],
    error: failure?.message ?? '',
    saving: saving.isPending,
    change: (body: SharedAssistantChange) => saving.mutate(body),
    toggle: () => setOpen((wasOpen) => !wasOpen)
  };
}
