// "Reduce effects" in Settings turns the glow, art and blur off at once, and the choice is still there after a restart.
import { expect, test } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo } from './go-app';

test('Reduce effects applies at once and survives a reload', async ({ browser }) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-fx-'));
  const server = await startGo(dataDir);
  const context = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  try {
    const page = await openApp(context, server);
    await page.evaluate(() => (location.hash = '#/settings'));
    const sw = page.getByRole('checkbox', { name: /Reduce effects/ });
    await expect(sw).not.toBeChecked();
    await expect(page.locator('html')).not.toHaveAttribute('data-effects', 'off');
    await sw.click();
    await expect(sw).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-effects', 'off');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-effects', 'off');
    await expect(page.getByRole('checkbox', { name: /Reduce effects/ })).toBeChecked();
    await page.getByRole('checkbox', { name: /Reduce effects/ }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-effects', 'off');
  } finally {
    await context.close();
    await server.close();
    removeDir(dataDir);
  }
});
