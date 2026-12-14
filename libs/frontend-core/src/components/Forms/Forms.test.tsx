import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { expectFocusReturnsTo, expectNoAxeViolations } from '../../testing';
import { FormDialog, FormErrorSummary, FormSection } from '.';

it('names the form dialog and submits once while available', async () => {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  const nameInput = createRef<HTMLInputElement>();
  const dialog = (busy: boolean) => (
    <FormDialog
      open
      title="Edit project"
      submitLabel="Save"
      busy={busy}
      initialFocus={nameInput}
      onSubmit={onSubmit}
      onCancel={onCancel}
      errors={[{ fieldId: 'project-name', message: 'Enter the project name' }, { message: 'Last attempt failed' }]}
    >
      <FormSection label="Project details">
        <label htmlFor="project-name">Name</label>
        <input ref={nameInput} id="project-name" defaultValue="Dataset study" />
      </FormSection>
    </FormDialog>
  );
  const { rerender } = render(dialog(false));
  const modal = screen.getByRole('dialog', { name: 'Edit project' });
  await waitFor(() => expect(within(modal).getByRole('textbox', { name: 'Name' })).toHaveFocus());
  const fieldLink = within(modal).getByRole('link', { name: 'Enter the project name' });
  expect(fieldLink).toHaveAttribute('href', '#project-name');
  fieldLink.focus();
  fireEvent.click(fieldLink);
  expect(within(modal).getByRole('textbox', { name: 'Name' })).toHaveFocus();
  expect(within(modal).getByRole('group', { name: 'Project details' })).toBeVisible();
  fireEvent.submit(within(modal).getByRole('button', { name: 'Save' }).closest('form')!);
  expect(onSubmit).toHaveBeenCalledTimes(1);
  rerender(dialog(true));
  expect(within(modal).getByRole('button', { name: 'Save…' })).toBeDisabled();
  fireEvent.submit(within(modal).getByRole('button', { name: 'Save…' }).closest('form')!);
  expect(onSubmit).toHaveBeenCalledTimes(1);
  await expectNoAxeViolations(modal);
});

it('omits the error announcement when there is no error', () => {
  const { container } = render(<FormErrorSummary errors={[]} />);
  expect(container).toBeEmptyDOMElement();
});

it('cancels with Escape and returns focus, and keeps what was typed when a submit is refused', async () => {
  function Screen() {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [errors, setErrors] = useState<{ message: string; fieldId?: string }[]>([]);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          New group
        </button>
        <FormDialog
          open={open}
          title="New group"
          submitLabel="Create"
          onCancel={() => setOpen(false)}
          onSubmit={() => setErrors([{ message: 'That name is taken', fieldId: 'group-name' }])}
          errors={errors}
        >
          <label htmlFor="group-name">Name</label>
          <input id="group-name" value={name} onChange={(event) => setName(event.target.value)} />
        </FormDialog>
      </>
    );
  }
  render(<Screen />);
  const trigger = screen.getByRole('button', { name: 'New group' });
  await userEvent.click(trigger);
  const field = () => screen.getByRole('textbox', { name: 'Name' });
  await userEvent.type(field(), 'Lab{Enter}');
  expect(screen.getByRole('alert')).toHaveTextContent('That name is taken');
  expect(field()).toHaveValue('Lab');
  await userEvent.click(screen.getByRole('link', { name: 'That name is taken' }));
  expect(field()).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expectFocusReturnsTo(trigger);
});

it('rests on its first field when no other is asked for', async () => {
  render(
    <FormDialog open title="Rename" submitLabel="Save" onCancel={vi.fn()} onSubmit={vi.fn()}>
      <label htmlFor="rename">New name</label>
      <input id="rename" />
    </FormDialog>
  );
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'New name' })).toHaveFocus());
});

it('rests focus on the main area when its trigger has gone', async () => {
  function Page() {
    const [open, setOpen] = useState(false);
    return (
      <main tabIndex={-1}>
        {!open && <button onClick={() => setOpen(true)}>New</button>}
        <FormDialog
          open={open}
          title="New project"
          submitLabel="Create"
          onSubmit={() => {}}
          onCancel={() => setOpen(false)}
        >
          <input aria-label="Name" />
        </FormDialog>
      </main>
    );
  }
  const user = userEvent.setup();
  render(<Page />);
  await user.click(screen.getByRole('button', { name: 'New' }));
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus());
  await user.click(screen.getByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
});
