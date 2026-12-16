// Home must stay readable in every state, including text drawn over the hero art and glow. With invented overview data
// (the route below), each state is rendered in both themes; every text element's real colour is compared with the brightest
// 2% of the pixels behind it, measured on a copy of the page with all text made transparent. Needs 4.5:1 (3:1 for large text).
import { expect, test } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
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
    let lowest = 99;
    for (const name of Object.keys(SCENES) as (keyof typeof SCENES)[]) {
      for (const theme of ['dark', 'light']) {
        scene = name;
        await page.reload();
        await page.getByLabel('Status banner').waitFor();
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
        await page.waitForTimeout(500);
        const items = await page.evaluate(() => {
          const out: { t: string; x: number; y: number; w: number; h: number; col: string; size: number; bold: boolean }[] = [];
          const w = document.createTreeWalker(document.querySelector('.dash')!, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) {
            const el = n.parentElement!;
            if (!n.nodeValue!.trim() || el.closest('svg')) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            const r = document.createRange();
            r.selectNodeContents(n);
            const b = r.getBoundingClientRect();
            if (b.width < 2 || b.height < 2 || b.top > 1000 || b.bottom < 0) continue;
            // The state word is gradient text (transparent fill): judge it by the page text colour it fades from.
            const probe = document.createElement('i');
            probe.style.color = 'var(--text)';
            document.body.append(probe);
            const textCol = getComputedStyle(probe).color;
            probe.remove();
            const col = cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' ? textCol : cs.color;
            out.push({ t: n.nodeValue!.trim().slice(0, 30), x: b.left, y: b.top, w: b.width, h: b.height, col, size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight) >= 600 });
          }
          return out;
        });
        // CK_HOME_SHOTS=<dir> also saves what Home looks like in each state (for reviewing a change by eye).
        if (process.env.CK_HOME_SHOTS) await page.screenshot({ path: path.join(process.env.CK_HOME_SHOTS, `home-${name}-${theme}.png`) });
        // Hide the text only (the heading's gradient text is judged as white), keep everything else as painted.
        await page.addStyleTag({ content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}.home-state{background-image:none!important}' });
        await page.waitForTimeout(250);
        const shot = (await page.screenshot()).toString('base64');
        const res = await page.evaluate(
          async ({ shot, items }) => {
            const img = new Image();
            img.src = 'data:image/png;base64,' + shot;
            await img.decode();
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const g = c.getContext('2d')!;
            g.drawImage(img, 0, 0);
            const k = c.width / 1600;
            const L = (r: number, gg: number, b: number) => {
              const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
              return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b);
            };
            return items.map((it) => {
              const x = Math.max(0, Math.floor(it.x * k)), y = Math.max(0, Math.floor(it.y * k));
              const w = Math.min(c.width - x, Math.ceil(it.w * k)), h = Math.min(c.height - y, Math.ceil(it.h * k));
              const d = g.getImageData(x, y, w, h).data;
              const ls: number[] = [];
              for (let i = 0; i < d.length; i += 4) ls.push(L(d[i]!, d[i + 1]!, d[i + 2]!));
              ls.sort((a, b) => a - b);
              const bg = ls[Math.floor(ls.length * 0.98)] ?? 0;
              const m = it.col.match(/[\d.]+/g)!.map(Number);
              const fl = L(m[0]!, m[1]!, m[2]!);
              const ratio = (Math.max(fl, bg) + 0.05) / (Math.min(fl, bg) + 0.05);
              const large = it.size >= 24 || (it.size >= 18.66 && it.bold);
              return { t: it.t, ratio, need: large ? 3 : 4.5, col: it.col, bg: bg.toFixed(3), box: `${x},${y},${w},${h}` };
            });
          },
          { shot, items },
        );
        for (const r of res) {
          lowest = Math.min(lowest, r.ratio / (r.need / 4.5));
          if (r.ratio < r.need) failures.push(`${name}/${theme}: "${r.t}" ${r.ratio.toFixed(1)}:1 (needs ${r.need}) col=${r.col} bgL=${r.bg} box=${r.box}`);
        }
      }
    }
    expect(failures, failures.join('\n')).toEqual([]);
  } finally {
    await context.close();
    await server.close();
    removeDir(dataDir);
  }
});
