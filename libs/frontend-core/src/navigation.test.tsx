import { describe, it, expect } from 'vitest';
import { labelLayoutFor, createVisinNavigation } from './navigation';

const urls = {
  shell: 'https://app.test',
  vision: 'https://vision.test',
  label: 'https://label.test',
  account: 'https://account.test'
};

const labels = (nav: ReturnType<typeof createVisinNavigation>) => nav.groups.map((group) => group.label);
const texts = (nav: ReturnType<typeof createVisinNavigation>) =>
  nav.groups.map((group) => group.items.map((item) => item.text));

describe('createVisinNavigation', () => {
  it('gives every app the same groups, in the same order', () => {
    const expected = [
      ['For you', 'Explore', 'Leaderboards'],
      ['All projects', 'Runs'],
      ['Datasets'],
      ['Models'],
      ['Papers'],
      ['Jobs']
    ];

    // Crossing apps must not change what the menu contains.
    for (const local of ['shell', 'vision', 'label', 'account', null] as const) {
      const nav = createVisinNavigation(local, urls);
      expect(labels(nav)).toEqual(['Home', 'Projects', 'Data', 'Models', 'Papers', 'Labels']);
      expect(texts(nav)).toEqual(expected);
    }
  });

  it('links labeling across from another app', () => {
    const group = createVisinNavigation('vision', urls).groups.find((candidate) => candidate.label === 'Labels')!;

    expect(group.items).toMatchObject([{ href: 'https://label.test/jobs' }]);
  });

  it('keeps the current app sections as internal routes', () => {
    const [projects] = createVisinNavigation('vision', urls).groups[1].items;
    const [jobs] = createVisinNavigation('label', urls).groups[5].items;

    expect(projects.path).toBe('/projects');
    expect(projects.href).toBeUndefined();
    expect(jobs.path).toBe('/jobs');
    expect(jobs.href).toBeUndefined();
  });

  it('links the other app sections straight to that section', () => {
    const nav = createVisinNavigation('label', urls);
    const [datasets] = nav.groups[2].items;
    const [models] = nav.groups[3].items;
    const [papers] = nav.groups[4].items;
    const [jobs] = nav.groups[5].items;

    expect(datasets.href).toBe('https://vision.test/datasets');
    expect(datasets.path).toBeUndefined();
    expect(models.href).toBe('https://vision.test/models');
    expect(models.path).toBeUndefined();
    expect(papers.href).toBe('https://vision.test/papers');
    expect(jobs.path).toBe('/jobs');
    expect(jobs.href).toBeUndefined();
  });

  it('tolerates a trailing slash on the configured base URL', () => {
    const nav = createVisinNavigation('vision', { label: 'https://label.test/' });

    expect(nav.groups.at(-1)!.items[0]).toMatchObject({ href: 'https://label.test/jobs' });
  });

  it('omits sections, and then groups, whose app has no URL configured', () => {
    // Dead links into the current origin would 404; an absent entry is honest.
    expect(texts(createVisinNavigation('vision', {}))).toEqual([
      ['Leaderboards'],
      ['All projects', 'Runs'],
      ['Datasets'],
      ['Models'],
      ['Papers']
    ]);
    expect(texts(createVisinNavigation('label', {}))).toEqual([['Jobs']]);
    expect(labels(createVisinNavigation(null, { label: 'https://label.test' }))).toEqual(['Labels']);
  });

  it('keeps Projects lit on the pages a project leads to, only where they are local', () => {
    expect(createVisinNavigation('vision', urls).groups[1].match).toContain('/benchmarks');
    expect(createVisinNavigation('label', urls).groups[1].match).toEqual([]);
    expect(createVisinNavigation('vision', urls).groups[2].match).toEqual([]);
  });

  // shell-front renders every app on one page, so nothing links across.
  it('routes every listed app locally when several share the page', () => {
    const nav = createVisinNavigation(['shell', 'vision', 'label', 'account'], {});
    const items = [...nav.groups.flatMap((group) => group.items), ...nav.accountItems];

    expect(items.every((item) => item.path !== undefined && item.href === undefined)).toBe(true);
  });

  it('ignores the current app own URL', () => {
    const nav = createVisinNavigation('vision', { vision: 'https://vision.test' });

    expect(nav.groups[0].items.every((item) => item.path !== undefined)).toBe(true);
  });
});

describe('for a visitor', () => {
  const visitor = { isAuthenticated: false };

  it('leaves out what needs an account, so no entry leads to a sign-in wall', () => {
    const nav = createVisinNavigation('shell', urls, visitor);

    // Public models are downloadable without an account, like Papers and Leaderboards.
    expect(labels(nav)).toEqual(['Explore', 'Projects', 'Data', 'Models', 'Papers']);
    expect(texts(nav).flat()).not.toContain('Jobs');
    expect(texts(nav).flat()).not.toContain('For you');
  });

  it('opens on Explore at the front page rather than behind /explore', () => {
    const [explore] = createVisinNavigation('shell', urls, visitor).groups;

    expect(explore.items.slice(0, 1)).toMatchObject([{ text: 'Explore', path: '/' }]);
  });

  it('gives a signed-in session its own page first and Explore one tab over', () => {
    const [home] = createVisinNavigation('shell', urls).groups;

    expect(home.label).toBe('Home');
    expect(home.items.slice(0, 2)).toMatchObject([
      { text: 'For you', path: '/' },
      { text: 'Explore', path: '/explore' }
    ]);
  });

  it('links Explore across to the shell from another app', () => {
    const [explore] = createVisinNavigation('vision', urls, visitor).groups;

    expect(explore.items.slice(0, 1)).toMatchObject([{ href: 'https://app.test/' }]);
  });
});

describe('account items', () => {
  const sections = ['Profile', 'Groups', 'API keys', 'Connected apps', 'Assistant activity'];

  it('are local routes in the app that serves Account', () => {
    const { accountItems } = createVisinNavigation('account', urls);

    expect(accountItems.map((item) => item.text)).toEqual(sections);
    expect(accountItems.every((item) => item.path?.startsWith('/account/'))).toBe(true);
  });

  it('link to account-front from anywhere else', () => {
    const { accountItems } = createVisinNavigation('vision', urls);

    expect(accountItems[0]).toMatchObject({ href: 'https://account.test/account/profile' });
  });

  it('are absent when account-front is unconfigured', () => {
    expect(createVisinNavigation('vision', {}).accountItems).toEqual([]);
  });

  describe('the analyst settings', () => {
    it('are left out unless the app says the viewer may change them', () => {
      expect(createVisinNavigation('account', urls).accountItems.map((item) => item.text)).not.toContain('Analyst');
      expect(
        createVisinNavigation('account', urls, { analystSettings: false }).accountItems.map((item) => item.text)
      ).not.toContain('Analyst');
    });

    it('join Account as its last section, a local route where Account is served', () => {
      const { accountItems } = createVisinNavigation('account', urls, { analystSettings: true });

      expect(accountItems.map((item) => item.text)).toEqual([...sections, 'Analyst']);
      expect(accountItems.at(-1)).toMatchObject({ path: '/account/analyst' });
    });

    it('link to account-front from another app, and to nowhere without it', () => {
      expect(createVisinNavigation('vision', urls, { analystSettings: true }).accountItems.at(-1)).toMatchObject({
        href: 'https://account.test/account/analyst'
      });
      expect(createVisinNavigation('vision', {}, { analystSettings: true }).accountItems).toEqual([]);
    });
  });

  describe('the account menu', () => {
    const adminUrls = { ...urls, admin: 'https://admin.test/' };
    const menu = (...args: Parameters<typeof createVisinNavigation>) =>
      createVisinNavigation(...args).menuItems.map((item) => item.text);

    it('is short: Account settings once, never the Account sections repeated', () => {
      expect(menu('shell', adminUrls)).toEqual(['Account settings']);
    });

    it('adds Administration, last, only for a platform administrator and where Admin is configured', () => {
      expect(menu('shell', adminUrls, { platformAdmin: false })).not.toContain('Administration');
      expect(menu('account', urls, { platformAdmin: true })).not.toContain('Administration');
      const nav = createVisinNavigation(['shell', 'account'], adminUrls, { platformAdmin: true });
      expect(nav.menuItems.map((item) => item.text)).toEqual(['Account settings', 'Administration']);
      // Admin is its own app: always a link out.
      expect(nav.menuItems.at(-1)).toMatchObject({ href: 'https://admin.test/' });
      expect(nav.accountItems.map((item) => item.text)).not.toContain('Administration');
    });

    it('leads with the public page when there is one, a local route in the shell', () => {
      const nav = createVisinNavigation(['shell', 'account'], urls, { publicHandle: 'ada lovelace' });
      expect(nav.menuItems.map((item) => item.text)).toEqual(['Your public page', 'Account settings']);
      expect(nav.menuItems[0]).toMatchObject({ path: '/u/ada%20lovelace' });
      expect(menu('shell', urls)).not.toContain('Your public page');
    });

    it('links to the shell from another app, and leaves the page out without one', () => {
      expect(createVisinNavigation('account', urls, { publicHandle: 'ada' }).menuItems[0]).toMatchObject({
        href: 'https://app.test/u/ada'
      });
      expect(menu('account', { account: urls.account })).toEqual(['Account settings']);
    });

    it('is empty where Account is unreachable', () => {
      expect(menu('vision', {})).toEqual([]);
    });
  });
});

it.each(['/jobs/123/work', '/jobs/123/work/'])('uses the workbench layout for %s', (path) => {
  expect(labelLayoutFor(path)).toEqual({ maxContentWidth: 100000, showPageHeader: false });
});

it.each(['/jobs', '/jobs/new', '/projects/123/work'])('uses the reading layout for %s', (path) => {
  expect(labelLayoutFor(path)).toEqual({ maxContentWidth: 1400, showPageHeader: true });
});

it('leaves the detail heading to the job page', () => {
  expect(labelLayoutFor('/jobs/123')).toEqual({ maxContentWidth: 1400, showPageHeader: false });
});
