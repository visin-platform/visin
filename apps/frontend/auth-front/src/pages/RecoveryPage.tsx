import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { getGlobalConfig } from '../config/ConfigProvider';
import { errorMessage, usePageTitle } from '@visin/frontend-core';
export default function RecoveryPage() {
  const navigate = useNavigate();
  usePageTitle('Recover your account · Visin');
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const signIn = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    navigate('/recover', { replace: true });
  }, [navigate]);
  useEffect(() => {
    if (done) signIn.current?.focus();
  }, [done]);
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const base = getGlobalConfig().AUTH_PUBLIC_URL;
      if (!base) throw new Error('Authentication is not configured');
      const response = await fetch(`${base.replace(/\/$/, '')}/auth/recover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Recovery could not be completed');
      setPassword('');
      setConfirmation('');
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, 'Recovery could not be completed'));
    } finally {
      setBusy(false);
    }
  };
  const valid = Boolean(token) && password.length >= 10 && password.length <= 200 && password === confirmation;
  const mismatch = confirmation.length > 0 && password !== confirmation;
  return (
    <Stack component="main" spacing={2} sx={{ maxWidth: 480, mx: 'auto', p: 3 }}>
      <Typography component="h1" variant="h4">
        Recover your account
      </Typography>
      {done ? (
        <>
          <Alert severity="success">
            Your password was replaced and existing credentials were revoked. Sign in again.
          </Alert>
          <Button component={Link} to="/" ref={signIn}>
            Sign in
          </Button>
        </>
      ) : (
        <Stack
          component="form"
          spacing={2}
          onSubmit={(event) => {
            event.preventDefault();
            if (valid && !busy) void submit();
          }}
        >
          {!token && <Alert severity="warning">Open the complete recovery link supplied by your administrator.</Alert>}
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            required
            label="New password"
            helperText="Use 10 to 200 characters."
            error={password.length > 0 && (password.length < 10 || password.length > 200)}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextField
            required
            label="Confirm password"
            error={mismatch}
            helperText={mismatch ? 'Passwords must match.' : undefined}
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
          />
          <Button type="submit" disabled={!valid || busy}>
            Set new password
          </Button>
        </Stack>
      )}
    </Stack>
  );
}
