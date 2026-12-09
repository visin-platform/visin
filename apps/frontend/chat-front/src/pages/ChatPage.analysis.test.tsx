import { state } from '../test/chatFixtures';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../services/apiClient';
import '../utils/chatContext';
import Chat from './ChatPage';
it('supports human conversation when assistants are unavailable', async () => {
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(await screen.findByLabelText('Message')).toBeInTheDocument();
  expect(screen.queryByText(/Private analysis/)).toBeNull();
  fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Compare these experiments?' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
  await waitFor(() =>
    expect(api).toHaveBeenCalledWith(
      '/conversations/c1/messages',
      expect.objectContaining({ body: 'Compare these experiments?', clientId: expect.any(String) })
    )
  );
});

it('disables private assistant sends when the provider is unconfigured', async () => {
  state.conversations[0].kind = 'assistant';
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(
    await screen.findByText('The analyst is not turned on for this deployment. Ask an administrator.')
  ).toBeInTheDocument();
  expect(screen.getByLabelText('Ask a follow-up')).toBeDisabled();
  expect(screen.queryByRole('button', { name: 'Set up' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Analyst settings' })).toBeNull();
});

it('shows measured evidence and submits a reviewed finding through the separate save action', async () => {
  const training = '111111111111111111111111';
  state.enabled = true;
  state.conversations[0].kind = 'assistant';
  state.messages = [
    {
      _id: 'question1',
      kind: 'person',
      senderId: 'alice',
      senderName: 'Alice',
      body: 'What peaked?',
      seq: 1,
      createdAt: '2026-11-02T11:59:00Z',
      evidence: [],
      // What the question was about is kept with it: the chat is the same for every project.
      context: {
        projectId: 'project1',
        projectName: 'Road scene',
        trainingIds: [training],
        trainingLabels: [{ id: training, name: 'Base model' }]
      }
    },
    {
      _id: 'answer1',
      kind: 'assistant',
      replyTo: 'question1',
      senderName: 'Visin analyst',
      body: 'Validation peaked at epoch 42.',
      seq: 2,
      createdAt: '2026-11-02T12:00:00Z',
      evidence: [
        { tool: 'get_training', input: { training, trainings: [training, 'not-an-id'] }, at: '2026-11-02T12:00:00Z' }
      ]
    }
  ];
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(await screen.findByText('Validation peaked at epoch 42.')).toBeInTheDocument();
  // The question says what it was about; the answer names the run it read and links to it.
  expect(screen.getByTestId('asked-about')).toHaveTextContent('Road scene · Base model');
  expect(screen.getByRole('link', { name: 'Base model' })).toHaveAttribute('href', `/trainings/${training}`);
  expect(screen.queryByRole('link', { name: /not-an-id/ })).toBeNull();
  fireEvent.click(screen.getAllByRole('button', { name: 'Message actions' }).at(-1)!);
  fireEvent.click(screen.getByRole('menuitem', { name: 'Save as finding' }));
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Validation peak' } });
  fireEvent.change(screen.getByLabelText('Suggested next experiment (optional)'), {
    target: { value: 'Try earlier stopping' }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save finding' }));
  await waitFor(() =>
    expect(api).toHaveBeenCalledWith('/conversations/c1/findings', {
      messageId: 'answer1',
      title: 'Validation peak',
      body: 'Validation peaked at epoch 42.',
      recommendations: 'Try earlier stopping'
    })
  );
});

it('lets users stop a durable analysis job', async () => {
  state.conversations[0].kind = 'assistant';
  state.enabled = true;
  state.runs = [{ _id: 'job1', state: 'running', activity: 'Reading epochs' }];
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(await screen.findByText('Reading epochs')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Stop the analyst' }));
  await waitFor(() => expect(api).toHaveBeenCalledWith('/conversations/c1/cancel', {}));
});

it('offers to retry the question behind a failed analysis, and only while it is the latest run', async () => {
  state.conversations[0].kind = 'assistant';
  state.enabled = true;
  state.messages = [
    {
      _id: 'q1',
      kind: 'person',
      senderName: 'Alice',
      body: 'Where did it peak?',
      seq: 1,
      createdAt: '2026-11-02T12:00:00Z',
      evidence: [],
      context: {
        projectId: 'p1',
        projectName: 'IseAuto',
        trainingIds: ['t1'],
        trainingLabels: [{ id: 't1', name: 'Base' }]
      }
    }
  ];
  state.runs = [{ _id: 'job1', messageId: 'q1', state: 'failed', activity: 'Failed', error: 'Provider unavailable' }];
  // The person has since moved to another page: the retried question is still about the one it was asked on.
  window.__visinPageContext = { projectId: 'p9', trainingIds: [], title: 'Elsewhere' };
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(await screen.findByText('Provider unavailable')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() =>
    expect(api).toHaveBeenCalledWith(
      '/conversations/c1/messages',
      expect.objectContaining({
        body: 'Where did it peak?',
        clientId: expect.any(String),
        context: { projectId: 'p1', trainingIds: ['t1'] }
      })
    )
  );
});

describe('setting up the analyst', () => {
  beforeEach(() => {
    state.conversations[0].kind = 'assistant';
    state.admin = true;
  });
  const settingsLink = () => screen.findByRole('link', { name: 'Analyst settings' });

  it("sends an administrator to Account's Analyst section, from the list, the notice and the new chat screen", async () => {
    render(<Chat panel />);
    // Inside neither the shell nor a configured account address, the path is the one the shell serves.
    expect(await settingsLink()).toHaveAttribute('href', '/account/analyst');
    fireEvent.click(await screen.findByText('Research discussion'));
    expect(await screen.findByText('The analyst is not turned on yet.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Set up' })).toHaveAttribute('href', '/account/analyst');
    fireEvent.click(screen.getByRole('button', { name: 'Conversation list' }));
    fireEvent.click(screen.getByRole('button', { name: 'New chat' }));
    fireEvent.click(screen.getByRole('button', { name: 'Manage' }));
    expect(await screen.findByRole('link', { name: 'Set up the analyst' })).toHaveAttribute('href', '/account/analyst');
  });

  it('stays on the same origin inside the shell, and names the account app outside it', async () => {
    const shell = document.createElement('div');
    shell.id = 'shell-root';
    document.body.appendChild(shell);
    const inside = render(<Chat panel />);
    expect(await settingsLink()).toHaveAttribute('href', '/account/analyst');
    inside.unmount();
    shell.remove();

    state.accountUrl = 'https://account.example.test/';
    render(<Chat panel />);
    expect(await settingsLink()).toHaveAttribute('href', 'https://account.example.test/account/analyst');
  });

  it('shows nobody else a link, only that an administrator can turn it on', async () => {
    state.admin = false;
    render(<Chat panel />);
    fireEvent.click(await screen.findByText('Research discussion'));
    expect(
      await screen.findByText('The analyst is not turned on for this deployment. Ask an administrator.')
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Set up' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Analyst settings' })).toBeNull();
  });
});

describe('when an administrator changes the analyst', () => {
  it('offers it as soon as Account says it was saved, without a reload', async () => {
    state.conversations[0].kind = 'assistant';
    render(<Chat panel />);
    fireEvent.click(await screen.findByText('Research discussion'));
    expect(await screen.findByLabelText('Ask a follow-up')).toBeDisabled();
    state.enabled = true;
    act(() => {
      window.dispatchEvent(new CustomEvent('visin:analyst-settings-changed'));
    });
    await waitFor(() => expect(screen.getByLabelText('Ask a follow-up')).toBeEnabled());
  });

  it('reads it again when the page comes back into view, and not while it is hidden', async () => {
    render(<Chat panel />);
    await screen.findByText('Research discussion');
    const reads = () =>
      (api as unknown as { mock: { calls: unknown[][] } }).mock.calls.filter((c) => c[0] === '/capabilities').length;
    const before = reads();
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(reads()).toBe(before);
    visibility.mockReturnValue('visible');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor(() => expect(reads()).toBe(before + 1));
    visibility.mockRestore();
  });
});

it('shows another participant’s shared progress without offering cancellation', async () => {
  state.runs = [
    {
      _id: 'job-shared',
      userId: 'bob',
      assistantName: 'Reviewer',
      state: 'running',
      activity: 'Preparing shared answer',
      canCancel: false,
      canRetry: false
    }
  ];
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(await screen.findByText('Preparing shared answer')).toBeInTheDocument();
  expect(within(screen.getByTestId('streaming-message')).getByText('Reviewer')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Stop the analyst' })).toBeNull();
});

it('does not offer retry for another participant’s failed shared question', async () => {
  state.enabled = true;
  state.messages = [
    {
      _id: 'q1',
      kind: 'person',
      senderName: 'Bob',
      body: 'Question',
      seq: 1,
      createdAt: '2026-11-04T12:00:00Z',
      evidence: []
    }
  ];
  state.runs = [
    {
      _id: 'job-shared',
      userId: 'bob',
      messageId: 'q1',
      state: 'failed',
      activity: 'Failed',
      error: 'The assistant could not complete this reply.',
      canCancel: false,
      canRetry: false
    }
  ];
  render(<Chat />);
  fireEvent.click(await screen.findByText('Research discussion'));
  expect(await screen.findByText('The assistant could not complete this reply.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
});

describe('asking about the page the person came from, on a phone', () => {
  const stubPhone = (phone: boolean) =>
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: phone && query.includes('max-width'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    );
  beforeEach(() => {
    window.__visinPageContext = { projectId: 'p1', projectName: 'Road scene', trainingIds: [], title: 'Road scene' };
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete window.__visinPageContext;
  });

  it('leads the conversation list with it, and opens the analyst on that page when tapped', async () => {
    stubPhone(true);
    const opened = vi.fn();
    window.addEventListener('visin:chat-context', opened);
    render(<Chat panel />);

    fireEvent.click(await screen.findByRole('button', { name: /Ask about this/ }));

    expect(opened).toHaveBeenCalledTimes(1);
    expect((opened.mock.calls[0][0] as CustomEvent).detail).toMatchObject({ kind: 'assistant', projectId: 'p1' });
    window.removeEventListener('visin:chat-context', opened);
  });

  it('opens on the list on a phone, rather than jumping into the analyst for the page it came from', async () => {
    stubPhone(true);
    state.enabled = true;
    state.conversations[0].kind = 'assistant';
    render(<Chat panel />);

    expect(await screen.findByRole('button', { name: /Ask about this/ })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Conversations' })).toBeVisible();
    expect(screen.queryByLabelText('Ask a follow-up')).not.toBeInTheDocument();
  });

  it('is not on the desktop panel, where the open conversation already says what Vivi sees', async () => {
    stubPhone(false);
    render(<Chat panel />);

    await screen.findByText('Research discussion');
    expect(screen.queryByRole('button', { name: /Ask about this/ })).not.toBeInTheDocument();
  });
});
