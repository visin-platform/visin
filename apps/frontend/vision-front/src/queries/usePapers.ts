import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paperService } from '../services/paperService';
import { savePaper, type PaperSave } from '../services/savePaper';
import type { Paper } from '../types/paper';
import { queryKeys } from './keys';

/** The public papers that cite a project. */
export const useProjectPapers = (projectId: string, limit: number) =>
  useQuery({
    queryKey: queryKeys.papers('public', { project: projectId }),
    queryFn: () => paperService.listPublic({ project: projectId, limit }),
    retry: false
  });

export const usePublicPaperList = (q: string, sort: PublicSort, page: number, limit: number, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.papers('public', { q, sort, page }),
    queryFn: () => paperService.listPublic({ search: q || undefined, sort, page, limit }),
    placeholderData: keepPreviousData,
    enabled
  });

type PublicSort = NonNullable<Parameters<typeof paperService.listPublic>[0]>['sort'];

/** The viewer's own papers, or the ones in their trash. */
export const useMyPapers = (userId: string | undefined, view: 'mine' | 'trash', enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.papers('mine', userId, view),
    queryFn: () => paperService.listMine(view),
    enabled
  });

/** One paper, as the viewer is allowed to see it. */
export const usePaper = (id: string, userId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: queryKeys.papers('one', id, userId),
    queryFn: () => paperService.get(id),
    enabled,
    retry: false
  });

/** The papers the viewer is named on that wait for their answer. */
export const useAuthorshipRequests = (userId: string) =>
  useQuery({ queryKey: queryKeys.papers('requests', userId), queryFn: paperService.authorshipRequests });

export const usePeopleSearch = (typed: string, enabled: boolean) =>
  useQuery({ queryKey: queryKeys.peopleSearch(typed), queryFn: () => paperService.searchPeople(typed), enabled });

/** The uploaded PDF's bytes. A paper read again has another page count, so it is fetched again. */
export const usePaperPdf = (paperId: string, pageCount: number | undefined, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.papers('pdf', paperId, pageCount),
    queryFn: () => paperService.pdf(paperId),
    enabled,
    staleTime: Infinity,
    gcTime: 5 * 60_000,
    retry: 1
  });

export function useRereadPaper(paperId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => paperService.refreshDocument(paperId),
    onSuccess: async (next) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.papers('pdf', paperId), refetchType: 'none' });
      queryClient.setQueryData(queryKeys.papers('document', paperId), next);
    }
  });
}

/** Reads every list and page of papers again. */
function useRefreshPapers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.papers() });
}

export function useAnswerAuthorship() {
  const refresh = useRefreshPapers();
  return useMutation({
    mutationFn: ({ id, linked }: { id: string; linked: boolean }) => paperService.answerAuthorship(id, linked),
    onSuccess: refresh
  });
}

export function useTrashPaper(id: string, onTrashed: () => void) {
  const refresh = useRefreshPapers();
  return useMutation({
    mutationFn: () => paperService.trash(id),
    onSuccess: async () => {
      await refresh();
      onTrashed();
    }
  });
}

export function useRestorePaper() {
  const refresh = useRefreshPapers();
  return useMutation({ mutationFn: paperService.restore, onSuccess: refresh });
}

export function useSavePaper({
  onCreated,
  onPdfStored,
  onSaved,
  onError
}: {
  onCreated: (id: string) => void;
  onPdfStored: () => void;
  onSaved: (paper: Paper) => void;
  onError: (error: Error) => void;
}) {
  const refresh = useRefreshPapers();
  return useMutation({
    mutationFn: (save: PaperSave) => savePaper(save, { onCreated, onPdfStored }),
    onSuccess: async (paper) => {
      await refresh();
      onSaved(paper);
    },
    onError: async (error) => {
      onError(error);
      // Part of the save may have gone through (the paper, its file): what the page shows is fetched again.
      await refresh();
    }
  });
}

export function useRemovePaperPdf(
  id: string | null,
  { onStart, onError }: { onStart: () => void; onError: (error: Error) => void }
) {
  const refresh = useRefreshPapers();
  return useMutation({
    mutationFn: () => paperService.removeUploadedPdf(id!),
    onMutate: () => onStart(),
    onSuccess: refresh,
    onError
  });
}
