import React, { useEffect, useRef, useState } from 'react';
import { PageHeader, ConfirmDialog, Loader, QueryState, useFocusAfterClose } from '@visin/frontend-core';
import { Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { LinkOff } from '@mui/icons-material';
import { useConnections, useRevokeConnection } from '../../queries/useConnections';
import { useMcpEndpoint } from '../../hooks/useMcpEndpoint';
import { SCOPE_DESCRIPTIONS } from '../../types/apiKey';
import { Connection } from '../../types/connection';

const formatDate = (value: string): string => new Date(value).toLocaleDateString();

const ConnectionsTab: React.FC = () => {
  const [confirm, setConfirm] = useState<Connection | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const focusAfterClose = useFocusAfterClose(confirm !== null);

  const connections = useConnections();
  const revoke = useRevokeConnection();
  const mcpEndpoint = useMcpEndpoint();

  // Revoked grants stay in the list on the server so the history is visible,
  // but this page answers "what can reach my account right now" — a disconnected
  // app in the list only invites someone to disconnect it again.
  const active = connections.data?.filter((connection) => !connection.revokedAt) ?? [];
  // A keyboard retry that works removes the Retry button it was pressed on: keep focus in the list. Done in an
  // effect, so it runs once the reloaded list has rendered and the button is really gone.
  const refocusAfterRetry = useRef(false);
  const retryConnections = () => {
    const region = listRef.current;
    refocusAfterRetry.current = Boolean(region?.contains(region.ownerDocument.activeElement));
    void connections.refetch();
  };
  useEffect(() => {
    if (!refocusAfterRetry.current || connections.isFetching) return;
    refocusAfterRetry.current = false;
    const region = listRef.current;
    if (connections.isSuccess && region?.ownerDocument.activeElement === region?.ownerDocument.body) region?.focus();
  }, [connections.isFetching, connections.isSuccess]);

  return (
    <Box>
      <PageHeader subtitle="Assistants you have connected to Visin. Each one can reach only what you could already see, and only the permissions you approved when you connected it." />
      <Paper
        ref={listRef}
        role="region"
        aria-label="Connected apps"
        tabIndex={-1}
        variant="outlined"
        sx={{ p: { xs: 2, md: 3 }, borderRadius: '16px' }}
      >
        <QueryState
          query={connections}
          loading={<Loader message="Loading connected apps" size={24} fullHeight={false} />}
          errorText="Your connected apps could not be loaded."
          onRetry={retryConnections}
          isEmpty={() => active.length === 0}
          empty={
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No apps are connected. An assistant that supports MCP can connect at{' '}
                {mcpEndpoint ? (
                  <Box component="code" sx={{ overflowWrap: 'anywhere' }}>
                    {mcpEndpoint}
                  </Box>
                ) : (
                  "this deployment's MCP endpoint"
                )}
                .
              </Typography>
            </Box>
          }
        >
          {() => (
            <Stack spacing={2}>
              {active.map((connection) => (
                <Paper
                  key={connection.id}
                  variant="outlined"
                  sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1, overflowWrap: 'anywhere' }}>
                        {connection.clientName}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                        {connection.scopes.map((scope) => (
                          <Tooltip key={scope} title={SCOPE_DESCRIPTIONS[scope]?.detail ?? scope}>
                            <Chip size="small" variant="outlined" label={scope} />
                          </Tooltip>
                        ))}
                      </Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Connected {formatDate(connection.createdAt)}
                        {connection.lastRenewedAt ? ` · last active ${formatDate(connection.lastRenewedAt)}` : ''}
                      </Typography>
                    </Box>

                    <Tooltip title="Disconnect">
                      <span>
                        <IconButton
                          size="small"
                          disabled={revoke.isPending}
                          onClick={() => {
                            revoke.reset();
                            setConfirm(connection);
                          }}
                          aria-label={`Disconnect ${connection.clientName}`}
                        >
                          <LinkOff fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Box>
                </Paper>
              ))}
            </Stack>
          )}
        </QueryState>
      </Paper>

      {confirm && (
        <ConfirmDialog
          open
          title={`Disconnect ${confirm.clientName}?`}
          // Said plainly rather than implying the cut is instant: access tokens
          // are stateless and unrevokable, so one already issued keeps working
          // until it expires. Revoking stops it getting another.
          confirmLabel="Disconnect"
          busy={revoke.isPending}
          error={revoke.error?.message}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            revoke.mutate(confirm.clientId, {
              onSuccess: () => {
                focusAfterClose(() => listRef.current);
                setConfirm(null);
              }
            });
          }}
        >
          It will not be able to renew its access. Anything it is holding right now keeps working for up to an hour.
        </ConfirmDialog>
      )}
    </Box>
  );
};

export default ConnectionsTab;
