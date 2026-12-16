// Phase 8 checks that close gaps in the feature parity map: export files, error states, keyboard-only use, small and
// zoomed windows. Synthetic data only.
import { expect, test, type Page } from '@playwright/test';
import AdmZip from 'adm-zip';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { removeDir } from './cleanup';
import { openApp, startGo } from './go-app';

const FIXTURE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/synthetic/notion-export');
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';

async function importDemo(page: Page) {
  const zip = new AdmZip();
  zip.addLocalFolder(FIXTURE);
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ck-verify-zip-'));
  const file = path.join(dir, 'export.zip');
  writeFileSync(file, zip.toBuffer());
  await page.evaluate(() => (location.hash = '#/import'));
  await page.getByLabel('Choose file to import').setInputFiles(file);
  await expect(page.getByRole('region', { name: 'Import preview' })).toBeVisible();
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Import report' })).toContainText('created');
  removeDir(dir);
}

async function withApp(browser: import('@playwright/test').Browser, opts: Parameters<import('@playwright/test').Browser['newContext']>[0], body: (page: Page) => Promise<void>) {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-verify-'));
  const server = await startGo(dataDir);
  const context = await browser.newContext(opts);
  try {
    const page = await openApp(context, server);
    await expect(page.getByText(/Welcome to Cipherkeep/)).toBeVisible();
    await body(page);
  } finally {
    await context.close();
    await server.close();
    removeDir(dataDir);
  }
}

test('every export produces a real file', async ({ browser }) => {
  test.setTimeout(120_000);
  await withApp(browser, { viewport: { width: 1360, height: 860 }, acceptDownloads: true }, async (page) => {
    await importDemo(page);
    const get = async (name: string | RegExp) => {
      const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]);
      const p = await dl.path();
      return { name: dl.suggestedFilename(), data: readFileSync(p) };
    };
    const vault = await get(/Markdown vault/);
    expect(vault.data.subarray(0, 2).toString()).toBe('PK');
    expect(new AdmZip(vault.data).getEntries().length).toBeGreaterThan(10);
    const json = await get('Full JSON backup');
    expect(Object.keys(JSON.parse(json.data.toString())).length).toBeGreaterThan(3);
    const csv = await get('commands');
    expect(csv.data.toString().split('\n').length).toBeGreaterThan(5);
    expect(csv.name).toMatch(/\.csv$/);
  });
});

test('a failed export shows an error toast, and a crashing screen shows the error screen', async ({ browser }) => {
  await withApp(browser, { viewport: { width: 1360, height: 860 } }, async (page) => {
    await page.evaluate(() => (location.hash = '#/import'));
    await page.route('**/export/json*', (r) => r.fulfill({ status: 500, body: 'no' }));
    await page.getByRole('button', { name: 'Full JSON backup' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await page.unroute('**/export/json*');

    // A failed save says so out loud (the app-wide error toast).
    await page.route('**/api/v1/settings', (r) => (r.request().method() === 'PUT' ? r.fulfill({ status: 500, json: { error: { code: 'ERROR', message: 'disk full' } } }) : r.continue()));
    await page.evaluate(() => (location.hash = '#/settings'));
    await page.getByLabel(/Blur sensitive content/).click({ force: true });
    await expect(page.locator('.toast.error')).toBeVisible();
    await page.unroute('**/api/v1/settings');

    await page.route('**/stats/overview*', async (route) => {
      const r = await route.fetch();
      const j = await r.json();
      j.skillMap = 5; // not a list: the Home screen cannot draw this
      await route.fulfill({ response: r, json: j });
    });
    await page.evaluate(() => (location.hash = '#/commands'));
    await page.evaluate(() => (location.hash = '#/'));
    await page.reload();
    await expect(page.getByText('This screen hit a problem')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  });
});

test('the app works with the keyboard alone, and focus is always visible', async ({ browser, browserName }) => {
  // WebKit (Safari, the macOS app) skips links on Tab unless full keyboard navigation is on; it reaches them with Alt+Tab.
  const TAB = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  test.setTimeout(120_000);
  await withApp(browser, { viewport: { width: 1360, height: 860 } }, async (page) => {
    await importDemo(page);
    await page.evaluate(() => (location.hash = '#/'));
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.evaluate(() => {
      document.body.tabIndex = -1;
      document.body.focus();
      document.body.removeAttribute('tabindex');
    });
    const seen: string[] = [];
    const bad: string[] = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(TAB);
      const f = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
        const ring = cs.boxShadow !== 'none';
        const r = el.getBoundingClientRect();
        return { label: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30), visible: outline || ring, onScreen: r.width > 0 && r.height > 0 };
      });
      if (!f) continue;
      seen.push(f.label);
      if (!f.visible) bad.push(f.label);
      if (!f.onScreen) bad.push(`${f.label} (off screen)`);
    }
    expect(seen[0]).toMatch(/skip/i);
    expect(seen.length).toBeGreaterThan(20);
    expect(bad, `focus not visible on: ${bad.join(', ')}`).toEqual([]);

    // Search palette, help, and the Commands list, all by key.
    await page.keyboard.press(`${MOD}+k`);
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.keyboard.press('?');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.evaluate(() => (location.hash = '#/commands'));
    await page.waitForTimeout(600);
    await page.locator('.lib-list').focus(); // the list is a Tab stop; this is the same as tabbing to it
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('button', { name: /Copy example/ }).first()).toBeVisible(); // the detail has loaded
    await page.keyboard.press('c');
    expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied.length)).toBeGreaterThan(0);
  });
});

const ROUTES = ['#/', '#/study', '#/commands', '#/notes', '#/labs', '#/graph', '#/import', '#/settings'];
const SIZES: [string, { width: number; height: number; deviceScaleFactor?: number }][] = [
  ['smallest window 760x520', { width: 760, height: 520 }],
  ['200% zoom on a 1440x900 window (720x450 css px)', { width: 720, height: 450, deviceScaleFactor: 2 }],
  ['large 2560x1440', { width: 2560, height: 1440 }],
  ['HiDPI 1360x860 at 2x', { width: 1360, height: 860, deviceScaleFactor: 2 }],
];
for (const [label, vp] of SIZES) {
  test(`nothing spills sideways at ${label}`, async ({ browser }) => {
    test.setTimeout(120_000);
    await withApp(browser, { viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor ?? 1 }, async (page) => {
      await importDemo(page);
      const spills: string[] = [];
      for (const theme of ['dark', 'light']) {
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
        for (const r of ROUTES) {
          await page.evaluate((h) => (location.hash = h), r);
          await page.waitForTimeout(500);
          const over = await page.evaluate(() => {
            const de = document.documentElement;
            const wide = de.scrollWidth - de.clientWidth;
            const main = document.querySelector('#main');
            const mainWide = main ? (main as HTMLElement).scrollWidth - (main as HTMLElement).clientWidth : 0;
            return Math.max(wide, mainWide);
          });
          if (over > 1) spills.push(`${theme} ${r}: ${over}px`);
        }
      }
      expect(spills, spills.join('\n')).toEqual([]);
    });
  });
}
