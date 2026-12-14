import { expectReflows } from './reflow';
import { test, expect, type Locator } from '@playwright/test';
import { scanAccessibility } from './axe';
import { decodeMaskRle, encodeMaskRle } from '../src/editor/maskCodec';

/**
 * Sign-in → open job → draw a box → Done → next frames → finished.
 * Backends are simulated with route interception (real sign-in needs Google),
 * so this exercises the real UI: routing, auth gating, the work queue, drawing,
 * autosave ahead of Done, and progress accounting.
 */

const PNG_1PX =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const user = { id: 'u1', email: 'worker@x.com', name: 'Worker' };

const job = {
  _id: 'j1',
  name: 'Street scenes with a long capture identifier camera_20261006_1297830973209471297890724',
  status: 'active',
  // Job detail tells a group member they may label; without it the editor
  // opens read-only in browse mode and never pulls work.
  canLabel: true,
  taskType: 'annotate',
  redundancy: 1,
  tasksCount: 3,
  classes: [
    { key: 'car', name: 'Car', color: '#2a78d6', hotkey: '1', tools: ['box', 'mask'], maskIndex: 1 },
    { key: 'road', name: 'Road', color: '#eb6834', hotkey: '2', tools: ['mask'], maskIndex: 2 }
  ],
  sensors: [{ key: 'camera', group: 'camera', kind: 'image' }],
  progress: { tasks: 3, completed: 0, done: 0, skipped: 0, myDone: 0 }
};

// Must satisfy the whole WorkItem shape, not just the parts the assertions read:
// the editor dereferences `annotation` without a guard, so an item missing it
// throws and React unmounts the tree to a blank page — which surfaces as the next
// locator timing out rather than as an error.
const workItem = (id: string) => ({
  task: { _id: id, jobId: 'j1', order: Number(id.slice(1)) - 1 },
  images: { frame: { url: PNG_1PX, width: 400, height: 300, stem: `frame_${id}` }, sensors: [] },
  position: { index: Number(id.slice(1)) - 1, total: 3 },
  annotation: { count: 0, mine: null, latest: null },
  suggestions: null
});

for (const input of ['pointer', 'keyboard', 'touch'] as const) {
  test.describe(input, () => {
    if (input === 'touch') test.use({ hasTouch: true, viewport: { width: 320, height: 740 } });
    test(`complete the labeling queue using ${input} box creation`, async ({ page }) => {
      // click and tap wait for a control to be enabled; press does not, so the keyboard path waits first. Done stays
      // disabled while the next frame loads, and on a slow machine a press could land before it was ready.
      const activate = async (locator: Locator) => {
        if (input === 'touch') return locator.tap();
        if (input === 'pointer') return locator.click();
        await expect(locator).toBeEnabled();
        return locator.press('Enter');
      };

      const finished: string[] = [];
      const saved: Record<string, unknown[]> = {};
      let savedMask: Buffer | null = null;
      let maskUrl: string | undefined;
      let signedIn = true;
      const points: unknown[] = [];

      if (input === 'keyboard') {
        await page.addInitScript(() =>
          localStorage.setItem(
            'visin-label-local-model',
            JSON.stringify({ url: 'http://localhost:5009', autoDetect: false })
          )
        );
        const modelMask = new Uint8Array(400 * 300);
        modelMask[200 * 400 + 200] = 1;
        const rle = Buffer.from(encodeMaskRle(400, 300, modelMask)).toString('base64');
        await page.route('http://localhost:5009/**', (route) => {
          const headers = {
            'access-control-allow-origin': '*',
            'access-control-allow-methods': 'GET, POST, OPTIONS',
            'access-control-allow-headers': 'content-type'
          };
          if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
          if (new URL(route.request().url()).pathname === '/info') {
            return route.fulfill({
              headers,
              json: {
                name: 'Test segmentation model',
                version: '1',
                device: 'cpu',
                classes: [],
                supports: { detect: false, segment: true }
              }
            });
          }
          points.push(route.request().postDataJSON().points);
          return route.fulfill({ headers, json: { rle, width: 400, height: 300, bbox: [200, 200, 1, 1], score: 1 } });
        });
      }

      await page.route(
        (url) => url.pathname.endsWith('/auth/verify'),
        (route) => route.fulfill({ json: { success: true, authenticated: signedIn, user: signedIn ? user : null } })
      );
      await page.route(
        (url) => url.pathname.endsWith('/auth/profile'),
        (route) => route.fulfill({ json: { success: true, user } })
      );
      await page.route(
        (url) => url.pathname.endsWith('/api/jobs'),
        (route) => route.fulfill({ json: { success: true, data: [job] } })
      );
      await page.route(
        (url) => url.pathname.endsWith('/api/jobs/j1'),
        (route) => route.fulfill({ json: { success: true, data: job } })
      );
      // Emulate the real lease semantics: `next` serves the first frame the user
      // hasn't finished and isn't already holding (excludeTaskIds).
      const pool = ['t1', 't2', 't3'];
      await page.route(
        (url) => url.pathname.endsWith('/api/jobs/j1/next'),
        (route) => {
          const body = route.request().postDataJSON() as { excludeTaskIds?: string[] } | null;
          const excluded = new Set(body?.excludeTaskIds || []);
          const id = pool.find((task) => !finished.includes(task) && !excluded.has(task)) ?? null;
          route.fulfill({ json: { success: true, data: id ? workItem(id) : null } });
        }
      );
      await page.route(
        (url) => /\/api\/tasks\/[^/]+\/annotation$/.test(url.pathname),
        (route) => {
          const id = route
            .request()
            .url()
            .match(/\/api\/tasks\/([^/]+)\/annotation$/)![1];
          saved[id] = (route.request().postDataJSON() as { objects: unknown[] }).objects;
          route.fulfill({ json: { success: true, data: { status: 'draft', objects: saved[id] } } });
        }
      );
      await page.route(
        (url) => url.pathname.endsWith('/api/tasks/t1/annotation/mask'),
        (route) => {
          savedMask = route.request().postDataBuffer();
          return route.fulfill({ json: { success: true } });
        }
      );
      await page.route(
        (url) => url.pathname.endsWith('/api/tasks/t1'),
        (route) => {
          const item = workItem('t1');
          const annotation = {
            status: 'draft',
            objects: saved.t1,
            mask: maskUrl ? { url: maskUrl, width: 400, height: 300 } : undefined,
            updatedAt: new Date().toISOString()
          };
          return route.fulfill({
            json: {
              success: true,
              data: {
                ...item,
                annotation: { count: 1, mine: signedIn ? annotation : null, latest: annotation }
              }
            }
          });
        }
      );
      await page.route(
        (url) => /\/api\/tasks\/[^/]+\/annotation\/done$/.test(url.pathname),
        (route) => {
          finished.push(
            route
              .request()
              .url()
              .match(/\/api\/tasks\/([^/]+)\/annotation\/done$/)![1]
          );
          route.fulfill({ json: { success: true, data: { status: 'done', objects: [] } } });
        }
      );

      // Signed-in user lands on the jobs list.
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 2, name: job.name })).toBeVisible();
      await expect(page.getByRole('heading', { level: 1, name: 'Jobs' })).toHaveCount(1);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      if (input === 'pointer') {
        await page.getByRole('link', { name: 'Details' }).click();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(job.name);
        await page.goBack();
      }

      // Open the editor: the first frame is already on screen.
      await activate(page.getByRole('link', { name: 'Start labeling' }));
      await expect(page.getByTestId('editor-canvas')).toBeVisible();
      await expect(page.getByText('0/3')).toBeVisible();
      const copyFrameLink = page.getByRole('button', { name: 'frame_t1, copy link to frame' });
      await expect(copyFrameLink).toBeVisible();
      const frameLink = await copyFrameLink.boundingBox();
      expect(frameLink?.width).toBeGreaterThanOrEqual(24);
      expect(frameLink?.height).toBeGreaterThanOrEqual(24);

      if (input !== 'pointer') {
        await activate(page.getByText('Frame view controls', { exact: true }));
        const frameImage = page.getByRole('img', { name: 'frame_t1', exact: true });
        const initial = (await frameImage.boundingBox())!;
        await activate(page.getByRole('button', { name: 'Zoom in', exact: true }));
        await expect.poll(async () => (await frameImage.boundingBox())!.width).toBeGreaterThan(initial.width);
        const zoomed = (await frameImage.boundingBox())!;
        await activate(page.getByRole('button', { name: 'Pan left', exact: true }));
        await expect.poll(async () => (await frameImage.boundingBox())!.x).toBeLessThan(zoomed.x);
        await activate(page.getByText('Frame view controls', { exact: true }));
        await expect(page.getByRole('button', { name: 'Pan left', exact: true })).toHaveCount(0);
      }
      if (input === 'touch') {
        await activate(page.getByRole('button', { name: /Objects/ }));
        await expect
          .poll(() =>
            page.evaluate(() => {
              if (document.documentElement.scrollWidth <= window.innerWidth) return [];
              return [...document.querySelectorAll('main *')]
                .filter((node) => node.getBoundingClientRect().right > window.innerWidth + 1)
                .slice(0, 12)
                .map((node) => [node.nodeName, node.className, Math.round(node.getBoundingClientRect().right)]);
            })
          )
          .toEqual([]);
        await activate(page.getByRole('button', { name: 'Add box' }));
        await activate(page.getByRole('button', { name: 'close objects' }));
        await expect(page.getByRole('region', { name: 'Frame objects' })).toHaveCount(0);
        await activate(page.getByRole('button', { name: /Done/ }));
      } else if (input === 'keyboard') {
        await page.getByRole('button', { name: 'keyboard shortcuts' }).press('Enter');
        const shortcuts = page.getByRole('switch', { name: 'Enable keyboard shortcuts' });
        await expect(shortcuts).toBeChecked();
        await shortcuts.press('Space');
        await expect(shortcuts).not.toBeChecked();
        await shortcuts.press('Escape');
        await page.getByRole('link', { name: 'Skip to content' }).press('Enter');
        await page.keyboard.press('k');
        await expect(page.getByText('0/3')).toBeVisible();
        await page.getByRole('button', { name: /Objects/ }).press('Enter');
        const report = await scanAccessibility(page, '[data-testid="object-list"]');
        expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual(
          []
        );
        await page.getByRole('spinbutton', { name: /Width/ }).fill('40');
        await page.getByRole('spinbutton', { name: /Height/ }).fill('32');
        await page.getByRole('button', { name: 'Add box' }).press('Enter');
        const x = page.getByRole('spinbutton', { name: /^X / });
        await x.fill('12');
        await page.getByRole('button', { name: 'Update box' }).press('Enter');
        await page.getByRole('button', { name: 'undo', exact: true }).press('Enter');
        await expect(x).toHaveValue('0');
        await page.getByRole('button', { name: 'redo', exact: true }).press('Enter');
        await expect(x).toHaveValue('12');
        await page.getByText('Mask controls', { exact: true }).press('Enter');
        const maskEdit = page.getByRole('form', { name: 'Edit one mask point' });
        const maskRead = page.getByRole('form', { name: 'Read one mask point' });
        for (const form of [maskEdit, maskRead]) {
          await form.getByRole('spinbutton', { name: 'Point X (px)' }).fill('100');
          await form.getByRole('spinbutton', { name: 'Point Y (px)' }).fill('100');
        }
        await maskRead.getByRole('button', { name: 'Read mask point' }).press('Enter');
        await expect(maskRead.getByRole('status')).toHaveText('(100, 100): Unlabeled');
        await maskEdit.getByRole('button', { name: 'Apply mask edit' }).press('Enter');
        await expect(maskRead.getByRole('status')).toHaveText('(100, 100): Car');
        await page.getByRole('button', { name: 'undo', exact: true }).press('Enter');
        await expect(maskRead.getByRole('status')).toHaveText('(100, 100): Unlabeled');
        await page.getByRole('button', { name: 'redo', exact: true }).press('Enter');
        await expect(maskRead.getByRole('status')).toHaveText('(100, 100): Car');
        const mask = () => savedMask && decodeMaskRle(savedMask);
        await expect.poll(() => mask()?.data[100 * 400 + 100]).toBe(1);
        const persisted = mask()!;
        maskUrl = await page.evaluate(
          ({ width, height, samples }) => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext('2d')!;
            const image = context.createImageData(width, height);
            for (const [index, value] of samples.entries()) image.data.set([value, value, value, 255], index * 4);
            context.putImageData(image, 0, 0);
            return canvas.toDataURL();
          },
          { width: persisted.width, height: persisted.height, samples: Array.from(persisted.data) }
        );
        await page.getByRole('button', { name: 'close objects' }).press('Enter');
        await expect(page.getByRole('button', { name: /Objects/ })).toBeFocused();
        await expect(page.getByRole('region', { name: 'Frame objects' })).toHaveCount(0);
        await expect(x).toHaveCount(0);
        await expect.poll(() => saved.t1?.[0]).toMatchObject({ bbox: [12, 0, 40, 32] });
        await expect(page).toHaveURL(/[?&]task=t1/);
        await page.reload();
        await page.getByRole('button', { name: /Objects \(1\)/ }).press('Enter');
        await page.getByRole('button', { name: 'Select Car, box 1' }).press('Enter');
        await expect(x).toHaveValue('12');
        await page.getByText('Mask controls', { exact: true }).press('Enter');
        await maskRead.getByRole('spinbutton', { name: 'Point X (px)' }).fill('100');
        await maskRead.getByRole('spinbutton', { name: 'Point Y (px)' }).fill('100');
        await maskRead.getByRole('button', { name: 'Read mask point' }).press('Enter');
        await expect(maskRead.getByRole('status')).toHaveText('(100, 100): Car');
        await page.getByRole('button', { name: 'segment tool' }).press('Enter');
        await page.getByText('Segment by point', { exact: true }).press('Enter');
        const prompt = page.getByRole('form', { name: 'Model prompt' });
        await prompt.getByRole('spinbutton', { name: 'Point X (px)' }).fill('200');
        await prompt.getByRole('spinbutton', { name: 'Point Y (px)' }).fill('200');
        const addPoint = prompt.getByRole('button', { name: 'Add point' });
        await addPoint.press('Enter');
        const keepMask = page.getByRole('button', { name: 'Keep mask' });
        await expect(keepMask).toBeEnabled();
        await expect(addPoint).toBeFocused();
        await expect(page.getByRole('list', { name: 'Model prompt points' })).toHaveText('Include (200, 200)');
        expect(points[0]).toEqual([{ x: 200.5, y: 200.5, label: 1 }]);
        await page.getByRole('button', { name: 'Clear points' }).press('Enter');
        await expect(addPoint).toBeFocused();
        await expect(keepMask).toBeDisabled();
        await addPoint.press('Enter');
        await expect(keepMask).toBeEnabled();
        await keepMask.press('Enter');
        await expect(addPoint).toBeFocused();
        await expect.poll(() => mask()?.data[200 * 400 + 200]).toBe(1);
        await page.getByRole('button', { name: 'close objects' }).press('Enter');
        await page.getByRole('button', { name: /Done/ }).press('Enter');
      } else {
        // Draw a box on the first frame, and finish it from the keyboard.
        const canvas = page.getByTestId('editor-canvas');
        const bounds = (await canvas.boundingBox())!;
        // The frame is fitted and centred, so draw around the middle of the surface.
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;
        await page.mouse.move(centerX - 80, centerY - 50);
        await page.mouse.down();
        await page.mouse.move(centerX + 80, centerY + 50, { steps: 5 });
        await page.mouse.up();
        await expect(page.getByTestId('box')).toHaveCount(1);

        await page.keyboard.press('Enter');
      }
      await expect(page.getByText('1/3')).toBeVisible();

      // Frames with nothing on them are finished the same way.
      await activate(page.getByRole('button', { name: /Done/ }));
      await expect(page.getByText('2/3')).toBeVisible();
      await activate(page.getByRole('button', { name: /Done/ }));

      // Queue exhausted → done screen with the session total.
      await expect(page.getByRole('heading', { level: 1, name: 'All done' })).toBeVisible();
      await expect(page.getByText(/You finished 3 this session/)).toBeVisible();
      expect(finished).toEqual(['t1', 't2', 't3']); // three distinct frames, in order
      // The box went to the server before its frame was closed.
      expect(saved.t1).toHaveLength(1);
      expect(saved.t1[0]).toMatchObject({ classKey: 'car', source: 'human' });
      if (input === 'keyboard') {
        expect(saved.t1[0]).toMatchObject({ bbox: [12, 0, 40, 32] });
        signedIn = false;
        await page.goto('/jobs/j1/work?task=t1');
        await page.getByRole('button', { name: /Objects \(1\)/ }).press('Enter');
        await expect(page.getByRole('button', { name: 'Select Car, box 1' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Add box' })).toHaveCount(0);
        await expect(page.getByRole('button', { name: /Delete Car/ })).toHaveCount(0);
        await page.getByText('Mask controls', { exact: true }).press('Enter');
        await expect(page.getByRole('button', { name: 'Read mask point' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Apply mask edit' })).toHaveCount(0);
      }
      if (input === 'touch') expect(saved.t1[0]).toMatchObject({ bbox: [0, 0, 3, 3] });
      await expectReflows(page);
    });
  });
}
