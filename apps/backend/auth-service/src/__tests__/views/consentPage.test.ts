import { describe, expect, it } from 'vitest';
import { consentPage } from '../../views/consentPage.js';

const render = (overrides: Partial<Parameters<typeof consentPage>[0]> = {}) =>
  consentPage({
    clientName: 'Notebook',
    params: {
      clientId: 'client-1',
      redirectUri: 'https://client.example.test/callback',
      resource: 'https://mcp.example.test',
      codeChallenge: 'challenge',
      scopes: ['vision:read', 'dataset:write']
    },
    action: '/oauth/authorize',
    token: 'consent-token',
    email: 'person@example.test',
    ...overrides
  });

describe('consentPage', () => {
  it('names the language, the page and its main region', () => {
    const html = render();
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toMatch(/<title>Connect to Visin<\/title>/);
    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html.match(/<h1>/g)).toHaveLength(1);
  });

  it('groups the requested permissions under a legend, each checkbox inside its own label', () => {
    const html = render();
    const fieldset = html.match(/<fieldset[^>]*>([\s\S]*?)<\/fieldset>/)?.[1] ?? '';
    expect(fieldset).toMatch(/^\s*<legend>Requested permissions<\/legend>/);
    const labels = [...fieldset.matchAll(/<label class="scope">([\s\S]*?)<\/label>/g)].map(([, inner]) => inner);
    expect(labels).toHaveLength(2);
    expect(labels[0]).toMatch(/<input type="checkbox" name="scope" value="vision:read" checked>/);
    expect(labels[0]).toMatch(/<span>Read your projects and training runs<\/span>/);
    expect(labels[1]).toMatch(/<span>Change your datasets<\/span>/);
  });

  it('gives both decisions a visible name, with Cancel first in reading order', () => {
    const buttons = [
      ...render().matchAll(/<button type="submit" name="decision" value="(\w+)"[^>]*>([^<]+)<\/button>/g)
    ];
    expect(buttons.map(([, value, text]) => [value, text])).toEqual([
      ['deny', 'Cancel'],
      ['approve', 'Connect']
    ]);
  });

  it('escapes a client name and keeps a long one from widening the page', () => {
    const html = render({ clientName: `<script>x</script>${'A'.repeat(200)}` });
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toMatch(/body\{[^}]*overflow-wrap:anywhere/);
    expect(html).toMatch(/\.row\{[^}]*flex-wrap:wrap/);
  });

  it('draws a visible focus ring', () => {
    expect(render()).toMatch(/:focus-visible\{outline:2px solid #16335e/);
  });

  it('says who is approving when the client gives no name', () => {
    const html = render({ clientName: undefined });
    expect(html).toMatch(/<h1>Connect an application<\/h1>/);
    expect(html).toMatch(/Signed in as person@example\.test/);
  });
});
