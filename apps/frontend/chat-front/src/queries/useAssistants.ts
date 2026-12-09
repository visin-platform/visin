import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { assistantService } from '../services/assistantService';
import type { PublicAssistant, Assistant } from '../types/assistant';
import { errorMessage } from '@visin/frontend-core';
const empty = { name: '', personality: '', paused: false };

const CATALOG_KEY = ['chat', 'assistants', 'catalog'] as const;
const MINE_KEY = ['chat', 'assistants', 'mine'] as const;

export function useAssistants() {
  const queryClient = useQueryClient();
  // The catalog is a nicety: when it cannot be read the page shows the person's own assistants without it.
  const catalogQuery = useQuery({
    queryKey: CATALOG_KEY,
    queryFn: ({ signal }) => assistantService.catalog(signal),
    retry: false
  });
  const mine = useQuery({ queryKey: MINE_KEY, queryFn: ({ signal }) => assistantService.list(signal), retry: false });
  const catalog: PublicAssistant[] = Array.isArray(catalogQuery.data) ? catalogQuery.data : [];
  const rows: Assistant[] = mine.data ?? [];
  const [editing, setEditing] = useState<string>();
  const [form, setForm] = useState(empty);
  const [actionError, setActionError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string>();
  const error = actionError || (mine.error instanceof Error ? mine.error.message : '');
  const change = async (operation: () => Promise<unknown>) => {
    setSaving(true);
    setActionError('');
    try {
      await operation();
      queryClient.setQueryData(MINE_KEY, await assistantService.list());
      setEditing(undefined);
      setForm(empty);
      setConfirmDelete(undefined);
    } catch (cause) {
      setActionError(errorMessage(cause, 'Could not save assistant'));
    } finally {
      setSaving(false);
    }
  };
  const save = () => change(() => assistantService.save(form, editing));
  const remove = (id: string) => change(() => assistantService.remove(id));
  /** Starts new analyses with this assistant, or goes back to the built-in analyst. Its other settings are kept. */
  const makeDefault = (row: Assistant, on: boolean) =>
    change(() =>
      assistantService.save({ name: row.name, personality: row.personality, paused: row.paused, default: on }, row._id)
    );

  return {
    catalog,
    rows,
    editing,
    setEditing,
    form,
    setForm,
    error,
    saving,
    confirmDelete,
    setConfirmDelete,
    empty,
    save,
    remove,
    makeDefault
  };
}
