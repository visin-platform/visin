import AxeBuilder from '@axe-core/playwright';
import { test, type Page } from '@playwright/test';

export async function scanAccessibility(page: Page, selector?: string) {
  const builder = new AxeBuilder({ page }).withTags([
    'wcag2a',
    'wcag2aa',
    'wcag21a',
    'wcag21aa',
    'wcag22a',
    'wcag22aa'
  ]);
  if (selector) builder.include(selector);
  const report = await builder.analyze();
  if (report.incomplete.length) {
    await test.info().attach('axe-manual-review', {
      contentType: 'application/json',
      body: JSON.stringify(
        report.incomplete.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))
      )
    });
  }
  return report;
}
