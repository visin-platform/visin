import { expect, type Page } from '@playwright/test';

/**
 * WCAG 1.4.4, 1.4.10 and 1.4.12 on the page as it stands: at 320 CSS pixels, held sideways, with text at 200% and
 * with a reader's own text spacing. The page must not scroll sideways, no text may be cut off and no control may sit
 * where it cannot be reached. A table, a canvas or a code block may scroll inside its own box.
 */

const TEXT_SPACING = `*:not(input):not(textarea) { line-height: 1.5 !important; letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`;

const findProblems = () => {
  const problems: string[] = [];
  const width = document.documentElement.clientWidth;
  const name = (element: Element) =>
    `<${element.tagName.toLowerCase()}> ${(element.getAttribute('aria-label') ?? element.textContent ?? '')
      .trim()
      .slice(0, 40)}`;
  const scrollsSideways = (element: Element) => {
    for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
      const { overflowX } = getComputedStyle(node);
      if ((overflowX === 'auto' || overflowX === 'scroll') && node.scrollWidth > node.clientWidth) return true;
    }
    return false;
  };
  // Kept for screen readers and the keyboard only, until focused: clipped away to nothing.
  const clippedAway = (element: Element) => {
    for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) {
      if (getComputedStyle(node).clipPath === 'inset(50%)') return true;
    }
    return false;
  };
  const hidden = (element: Element) =>
    !element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
    !!element.closest('[aria-hidden="true"], [inert]') ||
    clippedAway(element);

  if (document.documentElement.scrollWidth > width + 1) {
    // Name where the overflow starts: what reaches past the edge while its parent does not.
    const clipped = (element: Element) => {
      for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
        if (getComputedStyle(node).overflowX !== 'visible') return true;
      }
      return false;
    };
    const widest = [...document.body.querySelectorAll('*')].find((element) => {
      const { right, width: own } = element.getBoundingClientRect();
      return (
        own > 2 &&
        right > width + 1 &&
        element.parentElement!.getBoundingClientRect().right <= width + 1 &&
        !clipped(element)
      );
    });
    problems.push(`the page scrolls sideways${widest ? `, from ${name(widest)}` : ''}`);
  }

  for (const element of document.body.querySelectorAll('*')) {
    // Icons, drawings and the initial in an avatar are pictures: they keep their size, and the name is given in text.
    if (element.closest('svg, canvas, .MuiAvatar-root') || hidden(element)) continue;
    const box = element.getBoundingClientRect();
    // A box of a pixel or two is text for screen readers only, or a native input drawn by its label.
    if (box.width <= 2 || box.height <= 2) continue;
    const style = getComputedStyle(element);
    const control = element.matches('a[href], button, input, select, textarea, [role="button"], [role="tab"]');
    if (control && (box.right > width + 1 || box.left < -1) && !scrollsSideways(element))
      problems.push(`off screen: ${name(element)}`);
    const ownText = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent?.trim());
    if (!ownText || element.matches('input, textarea, select')) continue;
    const truncates = style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none';
    const clipsX = style.overflowX === 'hidden' || style.overflowX === 'clip';
    const clipsY = style.overflowY === 'hidden' || style.overflowY === 'clip';
    if (!truncates && clipsX && element.scrollWidth > element.clientWidth + 2)
      problems.push(`cut off at the side: ${name(element)}`);
    if (!truncates && clipsY && element.scrollHeight > element.clientHeight + 2)
      problems.push(`cut off below: ${name(element)}`);
  }
  return [...new Set(problems)];
};

export async function expectReflows(page: Page) {
  const before = page.viewportSize() ?? { width: 1280, height: 720 };
  const check = async (state: string) =>
    // Layouts that switch at a breakpoint settle a frame or two after the resize.
    await expect.poll(() => page.evaluate(findProblems), { message: state }).toEqual([]);

  await page.setViewportSize({ width: 320, height: 640 });
  await check('320 px wide');
  const spacing = await page.addStyleTag({ content: TEXT_SPACING });
  await check('320 px wide with text spacing');
  await spacing.evaluate((style) => (style as HTMLStyleElement).remove());
  await page.setViewportSize({ width: 640, height: 360 });
  await check('a phone held sideways');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await check('text at 200%');
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.setViewportSize(before);
}
