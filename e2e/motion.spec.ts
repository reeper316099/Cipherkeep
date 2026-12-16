// The state-change moment: when the real threat level changes, the old glow fades out while the new one fades in, the state
// word swaps, and afterwards only one glow layer is left. Under reduced motion nothing animates and no second layer shows.
import { expect, test } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo } from './go-app';

for (const reduced of [false, true]) {
  test(`state change ${reduced ? 'is instant under reduced motion' : 'crossfades'}`, async ({ browser }) => {
    const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-motion-'));
    const server = await startGo(dataDir);
    const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    try {
      const page = await openApp(context, server);
      let level = 'LOW';
      await page.route('**/stats/overview*', async (route) => {
        const r = await route.fetch();
        const j = await r.json();
        j.counts = { commands: 45, concepts: 11, labs: 6, projects: 2, log: 12, notes: 6, snippets: 1 };
        j.banner.threat = { level, score: 10, daysSinceActivity: level === 'LOW' ? 0 : 9, streak: 0, overdue: 0, explanation: 'demo' };
        await route.fulfill({ response: r, json: j });
      });
      await page.reload();
      await expect(page.locator('h1.home-state')).toHaveText('Sharp.');
      await expect(page.locator('.ambient')).toHaveCount(1);
      level = 'HIGH';
      // Any change to the library makes the app ask for a fresh overview.
      await page.evaluate(async () => {
        const token = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
        await fetch('/api/v1/snippets', {
          method: 'POST',
          headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
          body: JSON.stringify({ title: 'Demo', language: 'bash', code: 'ls' }),
        });
      });
      await expect(page.locator('.ambient[data-state="alert"]')).toHaveCount(1);
      const out = page.locator('.ambient.ambient-out[data-state="calm"]');
      if (reduced) {
        await expect(out).toHaveCSS('display', 'none');
        await expect(page.locator('.ambient[data-state="alert"]')).toHaveCSS('animation-name', 'none');
      } else {
        await expect(out).toHaveCount(1);
        await expect(out).toHaveCSS('animation-name', 'ambient-out');
      }
      await expect(page.locator('.ambient')).toHaveCount(1, { timeout: 3000 });
    } finally {
      await context.close();
      await server.close();
      removeDir(dataDir);
    }
  });
}
