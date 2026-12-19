import { describe, it, expect } from 'vitest';
import { useRef, useState } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Dialog } from '@mui/material';
import { useFocusAfterClose } from './useFocusAfterClose';

/** A row whose button opens a dialog; confirming removes the row, as a disconnect or a delete does. */
function Harness() {
  const [open, setOpen] = useState(false);
  const [row, setRow] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  const focusAfterClose = useFocusAfterClose(open);
  return (
    <>
      <div ref={list} role="region" aria-label="List" tabIndex={-1}>
        {row && <button onClick={() => setOpen(true)}>Remove row</button>}
      </div>
      {open && (
        <Dialog open>
          <button
            onClick={() => {
              setRow(false);
              focusAfterClose(() => list.current);
              setOpen(false);
            }}
          >
            Confirm
          </button>
          <button onClick={() => setOpen(false)}>Cancel</button>
        </Dialog>
      )}
    </>
  );
}

const openDialog = async () => {
  const trigger = screen.getByRole('button', { name: 'Remove row' });
  trigger.focus();
  fireEvent.click(trigger);
  await screen.findByRole('dialog');
};

describe('useFocusAfterClose', () => {
  it('focuses the target after the dialog has put focus back on a trigger that is gone', async () => {
    render(<Harness />);
    await openDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Remove row' })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'List' })).toHaveFocus();
  });

  it('leaves focus to the dialog when nothing was asked for', async () => {
    render(<Harness />);
    await openDialog();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Remove row' })).toHaveFocus();
  });
});
