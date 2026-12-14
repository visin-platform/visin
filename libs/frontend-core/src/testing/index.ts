import axe, { type RunOptions } from 'axe-core';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];

export async function expectNoAxeViolations(container: Element, options: RunOptions = {}) {
  const { violations } = await axe.run(container, {
    runOnly: { type: 'tag', values: wcagTags },
    ...options,
    rules: {
      ...options.rules,
      // jsdom provides no geometry or paint information. Check these rules in Chromium.
      'color-contrast': { enabled: false },
      'target-size': { enabled: false },
      'scrollable-region-focusable': { enabled: false }
    }
  });
  if (violations.length === 0) return;
  const report = violations
    .map(({ id, help, nodes }) => `${id}: ${help}\n${nodes.map((node) => `  ${node.target.join(' ')}`).join('\n')}`)
    .join('\n');
  throw new Error(report);
}

export function expectFocusReturnsTo(trigger: HTMLElement) {
  if (trigger.ownerDocument.activeElement !== trigger) {
    throw new Error('Focus did not return to the expected control.');
  }
}
