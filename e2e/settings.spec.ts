// Safety net for the Modern Cyber redesign: the appearance and study settings must still be saved and come back after the
// app is closed and opened again, whatever the Settings screen looks like. Invented data only.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo, type GoServer } from './go-app';

let server: GoServer | undefined;
let context: BrowserContext | undefined;
test.afterEach(async () => {
  await context?.close().catch(() => undefined);
  await server?.close().catch(() => undefined);
  context = server = undefined;
});

const accent = (page: Page) =>
  page.evaluate(() => document.documentElement.style.getPropertyValue('--accent-rgb').trim());

test('accent presets, a custom accent, blur and the new-cards limit survive a restart', async ({ browser }) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-settings-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    let page = await openApp(context, server);
    await page.goto(`${server.url}/#/settings`);

    // --- a preset accent applies at once (Rose is #fb7185) ---
    const rose = page.getByRole('button', { name: 'Accent Rose' });
    await rose.click();
    await expect(rose).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => accent(page)).toBe('251 113 133');

    // --- so does a custom colour (#3366cc) ---
    await page.getByLabel('Custom accent color').fill('#3366cc');
    await expect.poll(() => accent(page)).toBe('51 102 204');
    await expect(rose).toHaveAttribute('aria-pressed', 'false');

    // --- blur for screen sharing, and the study limit ---
    // click, then wait: the switch follows the saved setting, so it flips a moment after the click
    await page.getByLabel('Blur sensitive content (for screen sharing)').click();
    await expect(page.getByLabel('Blur sensitive content (for screen sharing)')).toBeChecked();
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('blur-sensitive'))).toBe(true);
    await page.getByLabel('New cards per day').fill('15');
    // the field saves as you type; wait for the save before closing the app
    await expect(page.getByLabel('New cards per day')).toHaveValue('15');
    await page.waitForTimeout(800);

    // --- close the app, open it again on the same folder ---
    await context.close();
    await server.close();
    server = await startGo(dataDir);
    context = await browser.newContext();
    page = await openApp(context, server);
    await page.goto(`${server.url}/#/settings`);

    await expect.poll(() => accent(page)).toBe('51 102 204');
    await expect(page.getByLabel('Blur sensitive content (for screen sharing)')).toBeChecked();
    await expect(page.getByLabel('New cards per day')).toHaveValue('15');
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('blur-sensitive'))).toBe(true);

    // --- switching back to a preset replaces the custom colour ---
    await page.getByRole('button', { name: 'Accent Cyan' }).click();
    await expect.poll(() => accent(page)).toBe('34 211 238');
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});
