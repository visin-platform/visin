import React, { useRef, useState } from 'react';
import { PageHeader, ConfirmDialog, Loader, QueryState, ResponsiveActions, StatusChip } from '@visin/frontend-core';
import { Alert, Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { Delete, Key, Visibility, Block } from '@mui/icons-material';
import { CreateApiKeyDialog, ShowTokenDialog } from '../apiKeys/ApiKeyDialogs';
import {
  useApiKeys,
  useCreateApiKey,
  useDeleteApiKey,
  useRevealApiKey,
  useRevokeApiKey
} from '../../queries/useApiKeys';
import { useFocusAfterClose } from '../../hooks/useFocusAfterClose';
import { ApiKey, ApiKeyScope, SCOPE_DESCRIPTIONS, statusOf } from '../../types/apiKey';

type PendingConfirm = { kind: 'revoke' | 'delete'; key: ApiKey };

// Every call site already decides whether it has a date to show, so this does
// not carry a null case of its own.
const formatDate = (value: string): string => new Date(value).toLocaleDateString();

const STATUS_COLOR = {
  active: 'success',
  revoked: 'default',
  expired: 'warning'
} as const;

const ApiKeysTab: React.FC = () => {
  const listRef = useRef<HTMLDivElement>(null);
  const menuButtons = useRef(new Map<string, HTMLButtonElement>());
  const [createOpen, setCreateOpen] = useState(false);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const focusAfterClose = useFocusAfterClose(confirm !== null);
  const [shown, setShown] = useState<{ token: string; isNew: boolean } | null>(null);

  const keys = useApiKeys();
  const createKey = useCreateApiKey();
  const revealKey = useRevealApiKey();
  const revokeKey = useRevokeApiKey();
  const deleteKey = useDeleteApiKey();

  const mutations = [createKey, revealKey, revokeKey, deleteKey];
  const busy = mutations.some((mutation) => mutation.isPending);
  // auth-service answers with a specific message for each rejection — a 501
  // when the deployment has not enabled keys, a 404 for a key that is not
  // yours. Surface it rather than a generic failure.
  const mutationError = confirm || createOpen ? null : mutations.find((mutation) => mutation.error)?.error;

  const create = (name: string, scopes: ApiKeyScope[], expiresInDays?: number) => {
    createKey.mutate(
      { name, scopes, expiresInDays },
      {
        onSuccess: (created) => {
          setCreateOpen(false);
          setShown({ token: created.token, isNew: true });
        }
      }
    );
  };

  const reveal = (key: ApiKey) => {
    revealKey.mutate(key.id, { onSuccess: (token) => setShown({ token, isNew: false }) });
  };

  const confirmCopy = (pending: PendingConfirm) =>
    pending.kind === 'revoke'
      ? {
          title: `Revoke ${pending.key.name}?`,
          children:
            'Anything using this key stops working immediately. The key stays in the list so you can see it existed.',
          confirmLabel: 'Revoke'
        }
      : {
          title: `Delete ${pending.key.name}?`,
          children: 'This cannot be undone. The record is removed entirely.',
          confirmLabel: 'Delete'
        };

  // The dialog opens from a menu that is gone by then: back to the key's menu button, or the list once it is deleted.
  const restoreFocus = (id: string, remove: boolean) =>
    focusAfterClose(() => (remove ? listRef.current : (menuButtons.current.get(id) ?? listRef.current)));

  const runConfirmed = () => {
    if (!confirm) return;
    const mutation = confirm.kind === 'revoke' ? revokeKey : deleteKey;
    mutation.mutate(confirm.key.id, {
      onSuccess: () => {
        restoreFocus(confirm.key.id, confirm.kind === 'delete');
        setConfirm(null);
      }
    });
  };

  return (
    <Box>
      <PageHeader
        subtitle="Keys let software act as you — an assistant connected over MCP, a script, a CI job. A key only reaches what you can already see, and only what you granted it."
        primaryAction={{
          label: 'New key',
          icon: <Key />,
          onClick: () => {
            createKey.reset();
            setCreateOpen(true);
          }
        }}
      />
      <Paper
        ref={listRef}
        role="region"
        aria-label="API keys"
        tabIndex={-1}
        variant="outlined"
        sx={{ p: { xs: 2, md: 3 }, borderRadius: '16px' }}
      >
        {mutationError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {mutationError.message}
          </Alert>
        )}

        <QueryState
          query={keys}
          loading={<Loader message="Loading API keys" size={24} fullHeight={false} />}
          errorText="Your API keys could not be loaded."
          onRetry={() => void keys.refetch()}
          empty={
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                You have no API keys. Create one to connect an assistant to your training runs.
              </Typography>
            </Box>
          }
        >
          {(list) => (
            <Stack spacing={2}>
              {list.map((key) => {
                const status = statusOf(key);
                return (
                  <Paper
                    key={key.id}
                    variant="outlined"
                    sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
                            {key.name}
                          </Typography>
                          <StatusChip label={status} tone={STATUS_COLOR[status]} variant="filled" />
                          {key.project && (
                            <Tooltip title="Limited to this project: it reaches nothing else">
                              <Chip size="small" variant="outlined" label={`Project: ${key.project.name}`} />
                            </Tooltip>
                          )}
                        </Box>
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontFamily: 'monospace', mb: 1 }}>
                          {key.prefix}…
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                          {key.scopes.map((scope) => (
                            <Tooltip key={scope} title={SCOPE_DESCRIPTIONS[scope]?.detail ?? scope}>
                              <Chip size="small" variant="outlined" label={scope} />
                            </Tooltip>
                          ))}
                        </Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Created {formatDate(key.createdAt)}
                          {' · '}
                          {/* The question people actually ask of this list is
                            "is anything still using this?" */}
                          {key.lastUsedAt ? `last used ${formatDate(key.lastUsedAt)}` : 'never used'}
                          {key.expiresAt ? ` · expires ${formatDate(key.expiresAt)}` : ''}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', flexShrink: 0 }}>
                        <Tooltip title="Show key">
                          <span>
                            <IconButton
                              size="small"
                              disabled={busy}
                              onClick={() => reveal(key)}
                              aria-label={`Show ${key.name}`}
                            >
                              <Visibility fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <ResponsiveActions
                          menuLabel={`More actions for ${key.name}`}
                          menuButtonRef={(button) => {
                            if (button) menuButtons.current.set(key.id, button);
                            else menuButtons.current.delete(key.id);
                          }}
                          keepOnDesktop={0}
                          actions={[
                            ...(status !== 'revoked'
                              ? [
                                  {
                                    label: `Revoke ${key.name}`,
                                    icon: <Block fontSize="small" />,
                                    disabled: busy,
                                    danger: true,
                                    onClick: () => {
                                      revokeKey.reset();
                                      setConfirm({ kind: 'revoke', key });
                                    }
                                  }
                                ]
                              : []),
                            {
                              label: `Delete ${key.name}`,
                              icon: <Delete fontSize="small" />,
                              disabled: busy,
                              danger: true,
                              onClick: () => {
                                deleteKey.reset();
                                setConfirm({ kind: 'delete', key });
                              }
                            }
                          ]}
                        />
                      </Box>
                    </Box>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </QueryState>
      </Paper>

      <CreateApiKeyDialog
        open={createOpen}
        busy={createKey.isPending}
        error={createKey.error?.message}
        onClose={() => setCreateOpen(false)}
        onCreate={create}
      />

      <ShowTokenDialog
        open={shown !== null}
        token={shown?.token ?? ''}
        isNew={shown?.isNew ?? false}
        onClose={() => setShown(null)}
      />

      {confirm && (
        <ConfirmDialog
          open
          {...confirmCopy(confirm)}
          busy={busy}
          error={(confirm.kind === 'revoke' ? revokeKey.error : deleteKey.error)?.message}
          onCancel={() => {
            restoreFocus(confirm.key.id, false);
            setConfirm(null);
          }}
          onConfirm={runConfirmed}
        />
      )}
    </Box>
  );
};

export default ApiKeysTab;
