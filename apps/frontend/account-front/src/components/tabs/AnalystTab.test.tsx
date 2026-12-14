import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import AnalystTab from './AnalystTab';
import { expectNoAxeViolations } from '@visin/frontend-core/testing';

const service = vi.hoisted(() => ({
  capabilities: vi.fn(),
  settings: vi.fn(),
  models: vi.fn(),
  usage: vi.fn()
}));
vi.mock('../../services/analystService', () => ({ analystService: service }));
const config = vi.hoisted(() => ({ ASSISTANT_PUBLIC_URL: 'https://assistants.test' as string | undefined }));
vi.mock('../../config/ConfigProvider', () => ({ getGlobalConfig: () => config }));
vi.mock('../../contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));

// The setup and usage views themselves are tested in `@visin/frontend-core`, where they live.
const settings = {
  enabled: true,
  provider: 'anthropic',
  model: '',
  dailyTokenLimit: 800000,
  tokenReservation: 160000,
  toolRounds: 8,
  tokensPerRound: 40000,
  minToolRounds: 2,
  maxToolRounds: 16,
  source: 'default',
  ready: false,
  missing: [],
  providers: []
};

const Where = () => <div data-testid="where">{useLocation().search}</div>;
const renderTab = (path = '/account/analyst') =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <AnalystTab />
        <Where />
      </MemoryRouter>
    </QueryClientProvider>
  );

beforeEach(() => {
  vi.clearAllMocks();
  config.ASSISTANT_PUBLIC_URL = 'https://assistants.test';
  service.capabilities.mockResolvedValue({ assistant: false, canConfigure: true });
  service.settings.mockResolvedValue(settings);
  service.models.mockResolvedValue({ provider: 'anthropic', models: [], recommended: null, reachable: true });
  // Never settles: only which view is on screen matters here.
  service.usage.mockReturnValue(new Promise(() => {}));
});

describe('who sees it', () => {
  it('explains, rather than showing a form, to someone who is not an administrator', async () => {
    service.capabilities.mockResolvedValue({ assistant: true, canConfigure: false });
    renderTab();
    expect(await screen.findByText('Only administrators can change the analyst settings.')).toBeInTheDocument();
    expect(service.settings).not.toHaveBeenCalled();
  });

  it('says so when chat is not set up, without asking anyone anything', async () => {
    config.ASSISTANT_PUBLIC_URL = undefined;
    renderTab();
    expect(await screen.findByText('Chat is not set up for this deployment.')).toBeInTheDocument();
    expect(service.capabilities).not.toHaveBeenCalled();
  });

  it('says when chat could not be reached, and why the settings could not be read', async () => {
    service.capabilities.mockRejectedValue(new Error('offline'));
    const first = renderTab();
    expect(await screen.findByText(/Chat could not be reached/)).toBeInTheDocument();
    first.unmount();
    service.capabilities.mockResolvedValue({ assistant: false, canConfigure: true });
    service.settings.mockRejectedValue(new Error('Forbidden'));
    renderTab();
    expect(await screen.findByText('Forbidden')).toBeInTheDocument();
  });
});

describe('moving between setup and usage', () => {
  it('opens on setup, switches by tab, and keeps the view in the address', async () => {
    renderTab();
    const tabs = await screen.findByRole('tablist', { name: 'Analyst' });
    const setup = within(tabs).getByRole('tab', { name: 'Setup' });
    const usage = within(tabs).getByRole('tab', { name: 'Usage and cost' });
    expect(setup).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByRole('list', { name: 'Setup steps' })).toBeInTheDocument();
    expect(service.usage).not.toHaveBeenCalled();
    setup.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(usage).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('tabpanel', { name: 'Usage and cost' }).id).toBe(usage.getAttribute('aria-controls'));
    expect(screen.getByTestId('where')).toHaveTextContent('?view=usage');
    expect(service.usage).toHaveBeenCalled();
    await userEvent.keyboard('{Home}{Enter}');
    expect(setup).toHaveFocus();
    expect(screen.getByTestId('where')).toHaveTextContent('');
    await expectNoAxeViolations(document.body);
  });

  it('opens straight on usage from a link', async () => {
    renderTab('/account/analyst?view=usage');
    const tabs = await screen.findByRole('tablist', { name: 'Analyst' });
    expect(within(tabs).getByRole('tab', { name: 'Usage and cost' })).toHaveAttribute('aria-selected', 'true');
  });
});
