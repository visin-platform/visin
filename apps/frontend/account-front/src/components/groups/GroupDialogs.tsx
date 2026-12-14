import React, { useId, useRef, useState } from 'react';
import { DialogContentText, TextField } from '@mui/material';
import { FormDialog } from '@visin/frontend-core';

interface CreateGroupDialogProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  error?: string;
  onCreate: (name: string) => void;
}

export const CreateGroupDialog: React.FC<CreateGroupDialogProps> = ({ open, busy, onClose, onCreate, error }) => {
  const [name, setName] = useState('');
  const [needsName, setNeedsName] = useState(false);
  const nameId = useId();
  const nameInput = useRef<HTMLInputElement>(null);
  const trimmed = name.trim();
  React.useEffect(() => {
    if (!open) {
      setName('');
      setNeedsName(false);
    }
  }, [open]);
  const nameError = needsName && !trimmed ? 'Enter a group name.' : undefined;
  const errors = [
    ...(nameError ? [{ message: nameError, fieldId: nameId }] : []),
    ...(error ? [{ message: error }] : [])
  ];

  const close = () => {
    setName('');
    onClose();
  };

  return (
    <FormDialog
      open={open}
      title="New group"
      onCancel={close}
      maxWidth="xs"
      submitLabel="Create"
      busy={busy}
      errors={errors}
      onSubmit={() => {
        if (trimmed) onCreate(trimmed);
        else {
          setNeedsName(true);
          nameInput.current?.focus();
        }
      }}
    >
      <DialogContentText sx={{ mb: 2 }}>
        You become the owner of the group and can invite members afterwards.
      </DialogContentText>
      <TextField
        autoFocus
        id={nameId}
        inputRef={nameInput}
        fullWidth
        size="small"
        label="Group name"
        value={name}
        error={Boolean(nameError)}
        helperText={nameError}
        slotProps={{ htmlInput: { 'aria-required': true, readOnly: busy } }}
        onChange={(event) => setName(event.target.value)}
      />
    </FormDialog>
  );
};
