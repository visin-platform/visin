import React, { useState } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import { GroupAdd, Groups } from '@mui/icons-material';
import { EmptyState, PageHeader, Panel, ConfirmDialog, QueryState } from '@visin/frontend-core';
import { useAuth } from '../../contexts/AuthContext';
import {
  useCreateGroup,
  useDeleteGroup,
  useDeleteGroupForever,
  useDeletedGroups,
  useMyGroups,
  useRemoveMember,
  useRenameGroup,
  useRestoreGroup,
  useUpdateMemberRole
} from '../../queries/useGroups';
import { Group } from '../../types/group';
import GroupCard from '../groups/GroupCard';
import DeletedGroups from '../groups/DeletedGroups';
import MyInvitations from '../groups/MyInvitations';
import { CreateGroupDialog } from '../groups/GroupDialogs';

type PendingConfirm =
  | { kind: 'deleteGroup'; group: Group }
  | { kind: 'deleteForever'; group: Group }
  | { kind: 'removeMember'; group: Group; userId: string };

const GroupsTab: React.FC = () => {
  const { user } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [trashOpen, setTrashOpen] = useState(false);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);

  const groups = useMyGroups();
  const deletedGroups = useDeletedGroups(trashOpen);

  const createGroup = useCreateGroup();
  const renameGroup = useRenameGroup();
  const deleteGroup = useDeleteGroup();
  const restoreGroup = useRestoreGroup();
  const deleteForever = useDeleteGroupForever();
  const updateMemberRole = useUpdateMemberRole();
  const removeMember = useRemoveMember();

  const mutations = [
    createGroup,
    renameGroup,
    deleteGroup,
    restoreGroup,
    deleteForever,
    updateMemberRole,
    removeMember
  ];
  const busy = mutations.some((mutation) => mutation.isPending);
  // group-service returns a specific message for each rejection (last owner,
  // duplicate member, insufficient role) — surface it rather than a generic
  // "something went wrong".
  const mutationError = mutations.find(
    (mutation) => mutation.error && (mutation !== createGroup || !createOpen)
  )?.error;

  const confirmCopy = (pending: PendingConfirm) => {
    switch (pending.kind) {
      case 'deleteGroup':
        return {
          title: `Delete ${pending.group.name}?`,
          children: 'The group moves to deleted groups, where an owner can restore it.',
          confirmLabel: 'Delete'
        };
      case 'deleteForever':
        return {
          title: `Permanently delete ${pending.group.name}?`,
          children: 'This cannot be undone. The group and its membership are removed for good.',
          confirmLabel: 'Delete forever'
        };
      case 'removeMember':
        return {
          title:
            pending.userId === user?.id
              ? `Leave ${pending.group.name}?`
              : `Remove ${pending.group.members.find((member) => member.userId === pending.userId)?.email || pending.userId}?`,
          children: `They lose access to everything shared with ${pending.group.name}.`,
          confirmLabel: 'Remove'
        };
    }
  };

  const runConfirmed = () => {
    if (!confirm) return;
    if (confirm.kind === 'deleteGroup') deleteGroup.mutate(confirm.group._id);
    if (confirm.kind === 'deleteForever') deleteForever.mutate(confirm.group._id);
    if (confirm.kind === 'removeMember') {
      removeMember.mutate({ groupId: confirm.group._id, userId: confirm.userId });
    }
    setConfirm(null);
  };

  return (
    <Box>
      <PageHeader
        subtitle="Groups control who you share datasets and labelling work with. Owners and admins can rename a group and manage its members."
        primaryAction={{ label: 'New group', icon: <GroupAdd />, onClick: () => setCreateOpen(true) }}
      />

      <MyInvitations />

      {mutationError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {mutationError.message}
        </Alert>
      )}

      <Panel aria-label="Your groups">
        <QueryState
          query={groups}
          loading={
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress size={28} />
            </Box>
          }
          errorText="Could not load your groups."
          empty={
            <EmptyState
              icon={<Groups />}
              title="No groups yet"
              description="You are not in any groups yet. Create one to start sharing work."
            />
          }
        >
          {(list) =>
            list.map((group) => (
              <GroupCard
                key={group._id}
                group={group}
                currentUserId={user?.id}
                busy={busy}
                onRename={(groupId, name) => renameGroup.mutate({ groupId, name })}
                onDelete={(target) => setConfirm({ kind: 'deleteGroup', group: target })}
                onChangeRole={(groupId, userId, role) => updateMemberRole.mutate({ groupId, userId, role })}
                onRemoveMember={(groupId, userId) => {
                  const target = list.find((candidate) => candidate._id === groupId);
                  if (target) setConfirm({ kind: 'removeMember', group: target, userId });
                }}
              />
            ))
          }
        </QueryState>
      </Panel>

      <Box sx={{ mt: 3 }}>
        <DeletedGroups
          groups={deletedGroups.data ?? []}
          loading={trashOpen && deletedGroups.isLoading}
          busy={busy}
          currentUserId={user?.id}
          expanded={trashOpen}
          onToggle={setTrashOpen}
          onRestore={(groupId) => restoreGroup.mutate(groupId)}
          onDeleteForever={(group) => setConfirm({ kind: 'deleteForever', group })}
        />
      </Box>

      <CreateGroupDialog
        open={createOpen}
        busy={createGroup.isPending}
        error={createGroup.error?.message}
        onClose={() => {
          createGroup.reset();
          setCreateOpen(false);
        }}
        onCreate={(name) => createGroup.mutate(name, { onSuccess: () => setCreateOpen(false) })}
      />

      {confirm && (
        <ConfirmDialog
          open
          busy={busy}
          {...confirmCopy(confirm)}
          onCancel={() => setConfirm(null)}
          onConfirm={runConfirmed}
        />
      )}
    </Box>
  );
};

export default GroupsTab;
