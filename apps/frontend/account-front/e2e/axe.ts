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
  // A dialog or menu that is still fading in reads as low contrast: measure the settled page.
  // Only running, finite ones: a paused animation and a spinner never finish, and a cancelled
  // transition rejects. Capped, so a page that keeps starting new ones is still scanned.
  await page.evaluate(() =>
    Promise.race([
      Promise.allSettled(
        document
          .getAnimations()
          .filter(
            (animation) =>
              animation.playState === 'running' && animation.effect?.getComputedTiming().endTime !== Infinity
          )
          .map((animation) => animation.finished)
      ),
      new Promise((resolve) => setTimeout(resolve, 2000))
    ])
  );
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
