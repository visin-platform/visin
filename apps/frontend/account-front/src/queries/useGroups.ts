import { useMutation, useQuery, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
import { groupService, type GroupPageUpdate } from '../services/groupService';
import { useAuth } from '../contexts/AuthContext';
import { queryKeys } from './keys';
import { Group, GroupRole } from '../types/group';

export const groupKeys = {
  mine: ['groups', 'mine'] as const,
  deleted: ['groups', 'deleted'] as const,
  invitations: ['groups', 'invitations'] as const
};

export const useMyGroups = () => {
  const { user } = useAuth();
  return useQuery({ queryKey: [...groupKeys.mine, user?.id], queryFn: groupService.listMine, enabled: !!user?.id });
};

export const useDeletedGroups = (enabled: boolean) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: [...groupKeys.deleted, user?.id],
    queryFn: groupService.listDeleted,
    enabled: enabled && !!user?.id
  });
};

/**
 * Every mutation here can change both lists (a delete moves a group from one to
 * the other, a restore moves it back), so they all invalidate both rather than
 * each guessing which half it touched.
 */
const useGroupMutation = <TArgs, TResult = unknown>(
  mutationFn: (args: TArgs) => Promise<TResult>
): UseMutationResult<TResult, Error, TArgs> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.mine });
      queryClient.invalidateQueries({ queryKey: groupKeys.deleted });
    }
  });
};

export const useCreateGroup = () => useGroupMutation((name: string) => groupService.create(name));

export const useRenameGroup = () =>
  useGroupMutation(({ groupId, name }: { groupId: string; name: string }) => groupService.rename(groupId, name));

export const useUpdateGroupPage = () =>
  useGroupMutation(({ groupId, page }: { groupId: string; page: GroupPageUpdate }) =>
    groupService.updatePage(groupId, page)
  );

export const useUploadGroupPicture = () =>
  useGroupMutation(({ groupId, image }: { groupId: string; image: Blob }) =>
    groupService.uploadPicture(groupId, image)
  );

export const useRemoveGroupPicture = () => useGroupMutation((groupId: string) => groupService.removePicture(groupId));

export const useDeleteGroup = () => useGroupMutation((groupId: string) => groupService.remove(groupId));

export const useRestoreGroup = () => useGroupMutation((groupId: string) => groupService.restore(groupId));

export const useDeleteGroupForever = () => useGroupMutation((groupId: string) => groupService.deleteForever(groupId));

export const useUpdateMemberRole = () =>
  useGroupMutation(({ groupId, userId, role }: { groupId: string; userId: string; role: GroupRole }) =>
    groupService.updateMemberRole(groupId, userId, role)
  );

export const useRemoveMember = () =>
  useGroupMutation(({ groupId, userId }: { groupId: string; userId: string }) =>
    groupService.removeMember(groupId, userId)
  );

export type { Group };

/** Invitations addressed to the signed-in account. */
export const useMyInvitations = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: [...groupKeys.invitations, user?.id],
    queryFn: groupService.listMyInvitations,
    enabled: !!user?.id
  });
};

/** Accepting joins a group, so the groups list changes as well as the invitations. */
export const useAnswerInvitation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, accept }: { id: string; accept: boolean }): Promise<void> => {
      if (accept) await groupService.acceptMyInvitation(id);
      else await groupService.declineMyInvitation(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupKeys.invitations });
      queryClient.invalidateQueries({ queryKey: groupKeys.mine });
    }
  });
};

/** People with an account who could be invited, once enough of a name or email is typed. */
export const useGroupCandidates = (groupId: string, search: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.groupCandidates(groupId, search),
    queryFn: () => groupService.searchCandidates(groupId, search),
    enabled,
    staleTime: 30_000
  });

export const useInviteAccount = (groupId: string, onInvited: (label: string) => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: GroupRole; label: string }) =>
      groupService.inviteAccount(groupId, userId, role),
    onSuccess: (_result, { label }) => {
      onInvited(label);
      // The person now has an invitation, so the search leaves them out.
      queryClient.invalidateQueries({ queryKey: queryKeys.groupCandidates(groupId) });
    }
  });
};

/** A single-use invitation link, for someone to be sent. */
export const useCreateInvitation = (groupId: string, onCreated: (token: string) => void | Promise<void>) =>
  useMutation({
    mutationFn: (role: GroupRole) => groupService.createInvitation(groupId, role),
    onSuccess: (invitation) => onCreated(invitation.token)
  });

export const useRevokeInvitations = (groupId: string, onRevoked: () => void) =>
  useMutation({
    mutationFn: () => groupService.revokeInvitations(groupId),
    onSuccess: onRevoked
  });

/** What happened to the group's projects and datasets; read only once asked for. */
export const useGroupActivity = (groupId: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.groupActivity(groupId),
    queryFn: () => groupService.activity(groupId),
    enabled
  });

/** What an invitation link offers. A spent or wrong one is not asked about again, and nothing of it is kept. */
export const useInvitationPreview = (userId: string | undefined, token: string, enabled: boolean) =>
  useQuery({
    queryKey: queryKeys.groupInvitation(userId, token),
    queryFn: () => groupService.previewInvitation(token),
    enabled,
    retry: false,
    gcTime: 0
  });

export const useAcceptInvitation = (
  token: string,
  { onAccepted, onFailed }: { onAccepted: () => void; onFailed: (error: Error) => void }
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => groupService.acceptInvitation(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.groups() });
      onAccepted();
    },
    onError: onFailed
  });
};
