// Home must stay readable in every state, including text drawn over the hero art and glow. With invented overview data
// (the route below), each state is rendered in both themes; every text element's real colour is compared with the brightest
// 2% of the pixels behind it, measured on a copy of the page with all text made transparent. Needs 4.5:1 (3:1 for large text).
import { expect, test } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { contrastFailures } from './contrast-helper';
import { openApp, startGo } from './go-app';

const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const DOMAINS = ['Linux', 'Bash', 'Networking', 'Web Security', 'Windows', 'Cryptography', 'Forensics', 'OSINT', 'Log Analysis', 'Scanning & Recon', 'Password Cracking', 'Reverse Engineering', 'Binary Exploitation'];
const SCORES = [42, 27, 8, 31, 20, 5, 0, 3, 12, 0, 2, 0, 1];
const SCENES = {
  calm: { level: 'LOW', days: 0, due: 8, overdue: 0, streak: 6, heat: [3, 1, 2, 5] },
  attention: { level: 'ELEVATED', days: 4, due: 21, overdue: 5, streak: 0, heat: [4, 6, 9] },
  alert: { level: 'HIGH', days: 9, due: 47, overdue: 18, streak: 0, heat: [9] },
} as const;

test('Home text is readable in every state and theme', async ({ browser }) => {
  test.setTimeout(180_000);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-contrast-'));
  const server = await startGo(dataDir);
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'reduce' });
  try {
    const page = await openApp(context, server);
    await expect(page.getByText(/Welcome to Cipherkeep/)).toBeVisible();
    let scene: keyof typeof SCENES = 'calm';
    await page.route('**/stats/overview*', async (route) => {
      const r = await route.fetch();
      const j = await r.json();
      const s = SCENES[scene];
      j.counts = { commands: 45, concepts: 11, labs: 6, projects: 2, log: 12, notes: 6, snippets: 1 };
      j.banner.threat = { level: s.level, score: 10, daysSinceActivity: s.days, streak: s.streak, overdue: s.overdue, explanation: `${s.level} (demo)` };
      j.streak = { current: s.streak, longest: 9 };
      j.study = { ...j.study, due: s.due, overdue: s.overdue, newAvailable: 4, newToday: 3, newPerDay: 10, reviewedToday: 0, retention30d: 75 };
      j.heatmap.days = {};
      s.heat.forEach((c, i) => (j.heatmap.days[day(s.days + i)] = c));
      j.skillMap = DOMAINS.map((name, i) => ({ name, weight: 1, score: SCORES[i], trend: null, parts: { concepts: 0, commands: 0, labs: 0, recency: 0 }, counts: { concepts: 0, commands: 0, labs: 0 } }));
      j.recommendations = [{ id: 'a', kind: 'review', title: `Review ${s.due} due cards`, why: 'Spaced repetition brings cards back before you forget them.', route: '/study', priority: 1 }];
      await route.fulfill({ response: r, json: j });
    });
    const failures: string[] = [];
    for (const name of Object.keys(SCENES) as (keyof typeof SCENES)[]) {
      for (const theme of ['dark', 'light']) {
        scene = name;
        await page.reload();
        await page.getByLabel('Status banner').waitFor();
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
        await page.waitForTimeout(500);
        if (process.env.CK_HOME_SHOTS) await page.screenshot({ path: path.join(process.env.CK_HOME_SHOTS, `home-${name}-${theme}.png`) });
        const r = await contrastFailures(page, '.dash', `${name}/${theme}`);
        failures.push(...r.failures);
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  } finally {
    await context.close();
    await server.close();
    removeDir(dataDir);
  }
});
