// The lock screen ("contained" mood) must be readable and must really set the contained state.
import { expect, test } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { contrastFailures } from './contrast-helper';
import { openApp, startGo } from './go-app';

test('the lock screen is contained and readable in both themes', async ({ browser }) => {
  test.setTimeout(120_000);
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ck-lock-'));
  let server = await startGo(dir);
  let context = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  try {
    let page = await openApp(context, server);
    await expect(page.getByText(/Welcome to Cipherkeep/)).toBeVisible();
    await page.evaluate(async () => {
      const b = (window as unknown as { cipherkeep: { apiBase: string; token: string } }).cipherkeep;
      const r = await fetch(`${b.apiBase}/api/v1/vault/enable`, {
        method: 'POST',
        headers: { authorization: `Bearer ${b.token}`, 'content-type': 'application/json' },
        body: JSON.stringify({ passphrase: 'correct horse battery' }),
      });
      if (!r.ok) throw new Error(String(r.status));
    });
    await context.close();
    await server.close();
    server = await startGo(dir);
    context = await browser.newContext({ viewport: { width: 1360, height: 860 } });
    page = await openApp(context, server);
    await expect(page.getByRole('heading', { name: /is locked/i })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-state', 'contained');
    const failures: string[] = [];
    for (const theme of ['dark', 'light']) {
      await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      await page.waitForTimeout(500);
      failures.push(...(await contrastFailures(page, 'body', `lock ${theme}`)).failures);
    }
    expect(failures, failures.join('\n')).toEqual([]);
  } finally {
    await context.close().catch(() => undefined);
    await server.close().catch(() => undefined);
    removeDir(dir);
  }
});
