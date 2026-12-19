import GroupManager from '../components/GroupManager';
import { useConfig } from '../config/ConfigProvider';
import { useEffect, useId, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  PaginationItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { PersonAdd, People } from '@mui/icons-material';
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  Panel,
  QueryState,
  SearchField,
  ResultsPagination,
  TableRegion,
  useFocusAfterClose
} from '@visin/frontend-core';
import StatusChip from '../components/StatusChip';
import { useUserNames } from '../queries/useUserNames';
import { formatAgo, formatDateTime } from '../utils/dateTime';
import {
  useCreateUser,
  useLinkedUser,
  useRecoveryToken,
  useRefreshUsers,
  useRevokeCredential,
  useSaveUser,
  useUser,
  useUserKeys,
  useUserMemberships,
  useUsers,
  useUserSessions,
  type User,
  type UserOrder
} from '../queries/useUsers';
export default function Users() {
  const refreshUsers = useRefreshUsers();
  const [selected, setSelected] = useState<User | null>(null);
  const [create, setCreate] = useState(false);
  // `?open=<id>` opens one person, from a name anywhere else in Administration (a run, a change in the history).
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;
  const sort: UserOrder = params.get('sort') === 'active' ? 'active' : 'new';
  const nextParams = (nextPage: number, term = q, order = sort) => {
    const next = new URLSearchParams(params);
    if (term) next.set('q', term);
    else next.delete('q');
    if (order === 'active') next.set('sort', order);
    else next.delete('sort');
    if (nextPage > 1) next.set('page', String(nextPage));
    else next.delete('page');
    return next;
  };
  const updateFilters = (term = q, order = sort) => {
    const next = nextParams(1, term, order);
    if (next.toString() !== params.toString()) setParams(next);
  };
  const openId = params.get('open');
  const linked = useLinkedUser(openId);
  useEffect(() => {
    if (linked.data && !selected) setSelected(linked.data);
  }, [linked.data, selected]);
  const query = useUsers(q, page, sort);
  const result = query.data;
  const pages = result ? Math.ceil(result.total / result.pageSize) : 0;
  return (
    <Stack spacing={3}>
      <FilterBar
        label="Filter users"
        onSubmit={(event) => {
          event.preventDefault();
          updateFilters(search.trim());
        }}
      >
        <SearchField
          label="Find users"
          placeholder="Name, email or handle"
          value={search}
          onChange={setSearch}
          sx={{ minWidth: { sm: 320 } }}
        />
        <Button type="submit" variant="outlined">
          Search
        </Button>
        <Button
          type="button"
          onClick={() => {
            setSearch('');
            updateFilters('', 'new');
          }}
        >
          Clear filters
        </Button>
        <TextField
          select
          size="small"
          label="Order"
          value={sort}
          onChange={(e) => updateFilters(q, e.target.value === 'active' ? 'active' : 'new')}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="new">Newest accounts</MenuItem>
          <MenuItem value="active">Recently active</MenuItem>
        </TextField>
        <Box sx={{ flex: 1, display: { xs: 'none', sm: 'block' } }} />
        <Button variant="contained" startIcon={<PersonAdd />} onClick={() => setCreate(true)}>
          Create user
        </Button>
      </FilterBar>
      <Typography role="status" variant="body2" color="text.secondary">
        {result && `${result.total} ${result.total === 1 ? 'user' : 'users'}`}
      </Typography>
      {linked.isError && <Alert severity="warning">That account could not be opened: {linked.error.message}</Alert>}
      <QueryState
        query={{ data: query.isPlaceholderData ? undefined : result, error: query.error }}
        loading={
          <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
            <CircularProgress aria-label="Loading users" />
          </Box>
        }
        errorText="Users could not be loaded."
      >
        {(data) => (
          <Panel>
            {data.users.length === 0 ? (
              <EmptyState
                icon={<People />}
                title={q ? 'No one matches that search' : 'No users yet'}
                description={q ? 'Try part of a name or email address.' : 'Create the first account with Create user.'}
              />
            ) : (
              <TableRegion label="User results">
                <Table size="medium" aria-label="Users">
                  <TableHead>
                    <TableRow>
                      {/* "Account" is the account's state (active, suspended); "Last active" is when it was used. */}
                      {['User', 'Roles', 'Account', 'Last active', ''].map((label) => (
                        <TableCell key={label} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {label}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.users.map((user) => (
                      <TableRow key={user._id} hover>
                        <TableCell>
                          <Typography sx={{ fontWeight: 600 }}>
                            {[user.firstName, user.lastName].filter(Boolean).join(' ') || user.email}
                          </Typography>
                          {(user.firstName || user.lastName) && (
                            <Typography variant="body2" color="text.secondary">
                              {user.email}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {user.roles.length ? (
                            user.roles.map((role) => (
                              <Chip key={role} size="small" color="primary" label={role} sx={{ mr: 0.5 }} />
                            ))
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              User
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <StatusChip state={user.status || 'active'} />
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {user.lastActiveAt ? (
                            <Tooltip title={formatDateTime(user.lastActiveAt)}>
                              <Typography component="span">{formatAgo(user.lastActiveAt)}</Typography>
                            </Tooltip>
                          ) : (
                            <Typography component="span" color="text.secondary">
                              Not yet
                            </Typography>
                          )}
                          {(user.lastSignInAt ?? user.lastLoginAt) && (
                            <Typography variant="body2" color="text.secondary">
                              Signed in {formatDateTime(user.lastSignInAt ?? user.lastLoginAt)}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="outlined"
                            aria-label={`Manage ${user.email}`}
                            onClick={() => setSelected(user)}
                          >
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableRegion>
            )}
          </Panel>
        )}
      </QueryState>
      {result && pages > 1 && (
        <>
          {!query.isPlaceholderData && page <= pages && (
            <Typography variant="body2" color="text.secondary">
              Showing {(page - 1) * result.pageSize + 1}–{Math.min(page * result.pageSize, result.total)} of{' '}
              {result.total}
            </Typography>
          )}
          <ResultsPagination
            label="User pages"
            page={Math.min(page, pages)}
            count={pages}
            renderItem={(item) => {
              const search = nextParams(item.page ?? 1).toString();
              return <PaginationItem {...item} component={RouterLink} to={{ search: search ? `?${search}` : '' }} />;
            }}
          />
        </>
      )}
      {selected && (
        <UserDialog
          key={selected._id}
          user={selected}
          close={() => {
            setSelected(null);
            if (params.has('open')) {
              params.delete('open');
              setParams(params, { replace: true });
            }
            refreshUsers();
          }}
        />
      )}
      {create && (
        <CreateUser
          close={() => {
            setCreate(false);
            refreshUsers();
          }}
        />
      )}
    </Stack>
  );
}
function UserDialog({ user, close }: { user: User; close: () => void }) {
  const formId = useId();
  const reasonField = useRef<HTMLInputElement>(null);
  const sessionsHeading = useRef<HTMLHeadingElement>(null);
  const keysHeading = useRef<HTMLHeadingElement>(null);
  const config = useConfig();
  const [recoveryLink, setRecoveryLink] = useState('');
  const recovery = useRecoveryToken(user._id, (token) =>
    setRecoveryLink(`${(config.AUTH_FRONT_URL || '').replace(/\/$/, '')}/recover#token=${token}`)
  );
  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [status, setStatus] = useState(user.status || 'active');
  const [isAdmin, setAdmin] = useState(user.roles.includes('admin'));
  const [reason, setReason] = useState('');
  const [reasonInvalid, setReasonInvalid] = useState(false);
  const [baseline, setBaseline] = useState<User | null>(null);
  const [confirmation, setConfirmation] = useState('');
  const [pendingRevoke, setPendingRevoke] = useState<{
    label: string;
    description: string;
    path: string;
    method: 'DELETE' | 'POST';
  } | null>(null);
  const focusAfterClose = useFocusAfterClose(pendingRevoke !== null);
  const detail = useUser(user._id);
  const actorName = useUserNames(detail.data?.history?.map((h) => h.actorId) ?? []);
  useEffect(() => {
    if (detail.data && !detail.isFetching && !baseline) {
      setBaseline(detail.data);
      setFirstName(detail.data.firstName || '');
      setLastName(detail.data.lastName || '');
      setStatus(detail.data.status || 'active');
      setAdmin(detail.data.roles.includes('admin'));
    }
  }, [detail.data, detail.isFetching, baseline]);
  const sessions = useUserSessions(user._id);
  const keys = useUserKeys(user._id);
  const groups = useUserMemberships(user._id);
  // Only what differs from the loaded account is sent, so the history records what actually changed.
  const changes = baseline
    ? {
        ...(firstName.trim() !== (baseline.firstName || '') ? { firstName } : {}),
        ...(lastName.trim() !== (baseline.lastName || '') ? { lastName } : {}),
        ...(status !== (baseline.status || 'active') ? { status } : {}),
        ...(isAdmin !== baseline.roles.includes('admin') ? { admin: isAdmin } : {})
      }
    : {};
  const deactivating = 'status' in changes && status !== 'active';
  const canSave =
    Boolean(baseline) && Object.keys(changes).length > 0 && (!deactivating || confirmation === user.email);
  const save = useSaveUser(user._id, close);
  const revoke = useRevokeCredential(user._id);
  const askToRevoke = (request: NonNullable<typeof pendingRevoke>) => {
    revoke.reset();
    setPendingRevoke(request);
  };
  return (
    <Dialog open onClose={close} fullWidth maxWidth="md">
      <DialogTitle>{user.email}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Alert severity="info">
            Suspending or deactivating signs the account out everywhere and revokes its API keys. Name and role changes
            keep its sessions. Deactivation retains owned data and memberships; it does not erase research. The last
            active platform administrator cannot be removed.
          </Alert>
          {[detail.error, sessions.error, keys.error, groups.error, save.error].filter(Boolean).map((error, i) => (
            <Alert key={i} severity="error">
              {error?.message}
            </Alert>
          ))}
          <Typography variant="body2">User ID: {user._id}</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button component={RouterLink} to={`/runs?userId=${user._id}`}>
              Vivi usage and runs
            </Button>
            <Button component={RouterLink} to={`/policies?userId=${user._id}`}>
              Vivi access and limits
            </Button>
          </Stack>
          <Stack
            component="form"
            id={formId}
            spacing={2}
            onSubmit={(event) => {
              event.preventDefault();
              if (!canSave || save.isPending) return;
              if (!reason.trim()) {
                setReasonInvalid(true);
                reasonField.current?.focus();
                return;
              }
              save.mutate({ revision: baseline?.adminRevision ?? 0, ...changes, reason });
            }}
          >
            <TextField
              disabled={!baseline}
              label="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <TextField
              disabled={!baseline}
              label="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <FormControlLabel
              control={<Checkbox disabled={!baseline} checked={isAdmin} onChange={(e) => setAdmin(e.target.checked)} />}
              label="Platform administrator"
            />
            <TextField
              select
              label="Account status"
              value={status}
              disabled={!baseline}
              onChange={(e) => setStatus(e.target.value)}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="suspended">Suspended</MenuItem>
              <MenuItem value="deleted">Deactivated (data retained)</MenuItem>
            </TextField>
            <TextField
              label="Reason for change"
              inputRef={reasonField}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonInvalid(false);
              }}
              onInvalid={() => setReasonInvalid(true)}
              error={reasonInvalid}
              helperText={reasonInvalid ? 'Enter a reason for this change.' : undefined}
              required
            />
            {deactivating && (
              <TextField
                label="Type the user's email to confirm"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
              />
            )}
          </Stack>
          <Button
            disabled={!config.AUTH_FRONT_URL || recovery.isPending}
            onClick={() => recovery.mutate(reason || 'Administrator assisted recovery')}
          >
            Create one-use recovery link
          </Button>
          {recovery.isError && <Alert severity="error">{recovery.error.message}</Alert>}
          {recoveryLink && (
            <Alert severity="warning">
              Share this link through your established secure channel. It expires in 24 hours and replaces any previous
              recovery link.
              <TextField
                fullWidth
                label="Recovery link (shown only here)"
                value={recoveryLink}
                slotProps={{ input: { readOnly: true } }}
              />
            </Alert>
          )}
          <Typography component="h2" variant="h6" ref={sessionsHeading} tabIndex={-1}>
            Sessions
          </Typography>
          {sessions.data?.map((s) => (
            <Stack key={s._id} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Typography>
                {s.method} · signed in {formatDateTime(s.createdAt)}
                {s.lastSeenAt && ` · last seen ${formatDateTime(s.lastSeenAt)}`}
              </Typography>
              <Button
                disabled={revoke.isPending}
                aria-label={`Revoke ${s.method} session from ${formatDateTime(s.createdAt)}`}
                onClick={() =>
                  askToRevoke({
                    label: `Revoke ${s.method} session from ${formatDateTime(s.createdAt)}`,
                    description: `This signs ${user.email} out of that session.`,
                    path: `/users/${user._id}/sessions/${s._id}`,
                    method: 'DELETE'
                  })
                }
              >
                Revoke
              </Button>
            </Stack>
          ))}
          {sessions.data?.length === 0 && <Typography>No active sessions.</Typography>}
          <Typography component="h2" variant="h6" ref={keysHeading} tabIndex={-1}>
            API keys
          </Typography>
          {keys.data?.map((k) => (
            <Stack key={k._id} direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Typography>
                {k.name} {k.revokedAt ? '(revoked)' : ''}
              </Typography>
              <Button
                disabled={!!k.revokedAt || revoke.isPending}
                aria-label={`Revoke API key ${k.name}`}
                onClick={() =>
                  askToRevoke({
                    label: `Revoke API key ${k.name}`,
                    description: 'Anything using this key stops working immediately.',
                    path: `/users/${user._id}/keys/${k._id}`,
                    method: 'DELETE'
                  })
                }
              >
                Revoke
              </Button>
            </Stack>
          ))}
          <Button
            color="error"
            disabled={revoke.isPending}
            onClick={() =>
              askToRevoke({
                label: 'Revoke all sessions and credentials',
                description: `${user.email} is signed out on every device. Their API keys, OAuth connections and pending recovery link stop working. The account itself stays active.`,
                path: `/users/${user._id}/revoke-sessions`,
                method: 'POST'
              })
            }
          >
            Revoke all sessions and credentials
          </Button>
          {pendingRevoke && (
            <ConfirmDialog
              open
              title={`${pendingRevoke.label}?`}
              confirmLabel="Revoke"
              busy={revoke.isPending}
              error={revoke.error?.message}
              onCancel={() => setPendingRevoke(null)}
              onConfirm={() => {
                const { path, method } = pendingRevoke;
                revoke.mutate(
                  { path, method },
                  {
                    onSuccess: () => {
                      const heading = path.includes('/keys/') ? keysHeading : sessionsHeading;
                      focusAfterClose(() => heading.current);
                      setPendingRevoke(null);
                    }
                  }
                );
              }}
            >
              {pendingRevoke.description}
            </ConfirmDialog>
          )}
          <Typography variant="h6">Group memberships</Typography>
          {groups.data?.map((g) => (
            <Typography key={g._id}>
              {g.name} · {g.members[0]?.role}
            </Typography>
          ))}
          <GroupManager userId={user._id} />
          <Typography variant="h6">Account change history</Typography>
          {detail.data?.history?.map((h, i) => (
            <Typography key={i} variant="body2">
              {formatDateTime(h.at)} · {h.reason} · {actorName(h.actorId)}
            </Typography>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Close</Button>
        <Button variant="contained" type="submit" form={formId} disabled={save.isPending || !canSave}>
          Save changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}
function CreateUser({ close }: { close: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const mutation = useCreateUser(close);
  return (
    <Dialog open onClose={close} fullWidth>
      <DialogTitle>Create password account</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography>Provide the initial credential to the user through your established secure channel.</Typography>
          {mutation.isError && <Alert severity="error">{mutation.error.message}</Alert>}
          <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField
            label="Initial password (10–200 characters)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Cancel</Button>
        <Button
          disabled={!email || password.length < 10 || password.length > 200 || mutation.isPending}
          onClick={() => mutation.mutate({ email, password })}
        >
          Create account
        </Button>
      </DialogActions>
    </Dialog>
  );
}
