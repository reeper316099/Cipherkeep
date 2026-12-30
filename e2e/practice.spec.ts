// Lab timeline: steps and the retro survive a restart and can be added to the writeup. Command drill: practice any category
// without changing the schedule. Synthetic data only.
import { expect, test } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo } from './go-app';

test('a lab keeps its timeline, and a drill leaves the schedule alone', async ({ browser }) => {
  test.setTimeout(120_000);
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ck-practice-'));
  let server = await startGo(dir);
  let context = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  try {
    let page = await openApp(context, server);
    await expect(page.getByText(/Welcome to Cipherkeep/)).toBeVisible();
    const call = (method: string, url: string, body?: unknown) =>
      page.evaluate(
        async ({ method, url, body }) => {
          const token = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
          const r = await fetch(`/api/v1${url}`, {
            method,
            headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
          });
          return r.json();
        },
        { method, url, body },
      );
    const lab = (await call('POST', '/labs', { title: 'Timeline Box', platform: 'Bandit' })) as { id: string };
    for (const [name, category] of [['ls', 'File System'], ['cd', 'File System'], ['ping', 'Networking']])
      await call('POST', '/commands', { name, title: name, category, explanation: `${name} does a thing`, examples: [{ command: `${name} -x`, description: `Run ${name} with x` }] });

    // ---- timeline ----
    await page.evaluate(() => (location.hash = '#/labs'));
    await page.getByText('Timeline Box').first().click();
    const tl = page.getByLabel('Lab timeline');
    await tl.getByLabel('What happened').fill('Scanned the host');
    await tl.getByLabel('Minutes').fill('12');
    await tl.getByRole('button', { name: 'Add step' }).click();
    await tl.getByLabel('Stage').selectOption('Solve');
    await tl.getByLabel('What happened').fill('Read the file');
    await tl.getByRole('button', { name: 'Add step' }).click();
    await expect(tl.getByText('2 steps · 12m').or(tl.getByText(/2 steps/))).toBeVisible();
    await tl.getByLabel('What I would do differently').fill('Scan all ports first.');
    await tl.getByRole('button', { name: 'Add timeline to writeup' }).click();
    await page.getByRole('button', { name: /^Save/ }).click();
    await expect.poll(async () => ((await call('GET', `/labs/${lab.id}`)) as { steps?: unknown[] }).steps?.length).toBe(2);
    const saved = (await call('GET', `/labs/${lab.id}`)) as { retro: string; writeup: string };
    expect(saved.retro).toBe('Scan all ports first.');
    expect(saved.writeup).toContain('1. **Recon** (12 min): Scanned the host');
    expect(saved.writeup).toContain('2. **Solve**: Read the file');

    // A restart keeps it.
    await context.close();
    await server.close();
    server = await startGo(dir);
    context = await browser.newContext({ viewport: { width: 1360, height: 900 } });
    page = await openApp(context, server);
    await page.evaluate(() => (location.hash = '#/labs'));
    await page.getByText('Timeline Box').first().click();
    await expect(page.getByLabel('Lab timeline').getByText('Scanned the host')).toBeVisible();

    // ---- drill ----
    const before = (await call('GET', '/commands?limit=50')) as { items: { name: string; practiceCount: number }[] };
    await page.evaluate(() => (location.hash = '#/study'));
    const drillCard = page.getByLabel('Command drill');
    await drillCard.getByLabel('Category').selectOption('File System');
    await drillCard.getByRole('button', { name: 'Start drill' }).click();
    await expect(page.getByText('Drill: nothing is scheduled')).toBeVisible();
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const flash = page.getByLabel('Flashcard');
      if (!(await flash.isVisible())) break;
      seen.add((await flash.innerText()).split('\n').find((l) => /ls|cd|ping/.test(l)) ?? '');
      const answer = page.getByLabel('Your answer');
      if (await answer.isVisible().catch(() => false)) {
        await answer.fill('wrong');
        await answer.press('Enter');
      } else {
        await page.keyboard.press('Space');
      }
      await page.keyboard.press('3');
      await page.waitForTimeout(150);
    }
    expect(seen.size).toBeGreaterThan(0);
    expect([...seen].join(' ')).not.toContain('ping');
    const after = (await call('GET', '/commands?limit=50')) as { items: { name: string; practiceCount: number }[] };
    expect(after.items.map((c) => [c.name, c.practiceCount])).toEqual(before.items.map((c) => [c.name, c.practiceCount]));
    const stats = (await call('GET', '/study/stats?tzOffset=0')) as { reviewedToday: number };
    expect(stats.reviewedToday).toBe(0);
  } finally {
    await context.close().catch(() => undefined);
    await server.close().catch(() => undefined);
    removeDir(dir);
  }
});
