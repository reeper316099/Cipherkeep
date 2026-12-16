// Measurements, not pass/fail gates (the generous limits only catch disasters). Run on request:
//   CK_PERF=1 npx playwright test e2e/perf.spec.ts
// Startup uses the same method as docs/style/BASELINE.md (median of 7 fresh loads, parity library, loopback). Frame times
// come from requestAnimationFrame gaps while Home scrolls and while the state-change crossfade plays, with the glow, art
// and blur on and then off. Headless browsers may not paint at the display's real rate, so compare on/off, not absolute fps.
import { expect, test } from '@playwright/test';
import { cpSync, mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { removeDir } from './cleanup';
import { openApp, startGo } from './go-app';

const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/compat/parity/library');
const median = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]!;
const pct = (a: number[], p: number) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))]!;

test.skip(!process.env.CK_PERF, 'measurements run only with CK_PERF=1');

test('startup and frame times', async ({ browser, browserName }) => {
  test.setTimeout(240_000);
  const dir = mkdtempSync(path.join(os.tmpdir(), 'ck-perf-'));
  cpSync(LIB, dir, { recursive: true });
  const server = await startGo(dir);
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
  try {
    const page = await openApp(context, server);
    const fcp: number[] = [];
    const dcl: number[] = [];
    for (let i = 0; i < 7; i++) {
      await page.reload();
      await page.locator('.home-hero').waitFor();
      const m = await page.evaluate(() => ({
        fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? -1,
        dcl: (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).domContentLoadedEventEnd,
      }));
      fcp.push(m.fcp);
      dcl.push(m.dcl);
    }
    console.log(`PERF ${browserName} startup: FCP median ${median(fcp).toFixed(0)} ms, DOMContentLoaded median ${median(dcl).toFixed(0)} ms`);

    const frames = async (label: string) => {
      await page.waitForTimeout(800); // let the page settle: the first frames after a load are not the steady state
      const r = await page.evaluate(async () => {
        const gaps: number[] = [];
        let last = performance.now();
        let stop = false;
        const tick = (t: number) => {
          gaps.push(t - last);
          last = t;
          if (!stop) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        const main = document.querySelector('#main') as HTMLElement;
        for (let i = 0; i < 24; i++) {
          main.scrollTop = i % 2 ? 0 : main.scrollHeight;
          await new Promise((res) => setTimeout(res, 100));
        }
        stop = true;
        return gaps.slice(2);
      });
      console.log(`PERF ${browserName} ${label}: ${r.length} frames, median ${median(r).toFixed(1)} ms, p95 ${pct(r, 0.95).toFixed(1)} ms, worst ${Math.max(...r).toFixed(1)} ms`);
      return r;
    };
    await page.evaluate(() => localStorage.removeItem('ck.effects'));
    await page.reload();
    await page.locator('.home-hero').waitFor();
    const on = await frames('scrolling Home, effects on');
    await page.evaluate(() => {
      localStorage.setItem('ck.effects', 'off');
      document.documentElement.dataset.effects = 'off';
    });
    await page.waitForTimeout(300);
    const off = await frames('scrolling Home, effects off');
    expect(pct(on, 0.95)).toBeLessThan(100);
    expect(pct(off, 0.95)).toBeLessThan(100);

    // The state-change crossfade: frame gaps during the 600 ms it plays.
    await page.evaluate(() => {
      localStorage.removeItem('ck.effects');
      delete document.documentElement.dataset.effects;
    });
    let level = 'LOW';
    await page.route('**/stats/overview*', async (route) => {
      const r = await route.fetch();
      const j = await r.json();
      j.banner.threat = { ...j.banner.threat, level, daysSinceActivity: level === 'LOW' ? 0 : 9, explanation: 'demo' };
      await route.fulfill({ response: r, json: j });
    });
    await page.reload();
    await page.locator('.home-hero').waitFor();
    await page.evaluate(() => {
      const w = window as unknown as { __gaps: number[]; __run: boolean };
      w.__gaps = [];
      w.__run = true;
      let last = performance.now();
      const tick = (t: number) => {
        w.__gaps.push(t - last);
        last = t;
        if (w.__run) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    level = 'HIGH';
    await page.evaluate(async () => {
      const b = (window as unknown as { cipherkeep: { token: string } }).cipherkeep;
      await fetch('/api/v1/snippets', { method: 'POST', headers: { authorization: `Bearer ${b.token}`, 'content-type': 'application/json' }, body: JSON.stringify({ title: 'x', language: 'bash', code: 'ls' }) });
    });
    await expect(page.locator('.ambient.ambient-out')).toHaveCount(1);
    await page.waitForTimeout(900);
    const g = await page.evaluate(() => {
      const w = window as unknown as { __gaps: number[]; __run: boolean };
      w.__run = false;
      return w.__gaps.slice(2);
    });
    console.log(`PERF ${browserName} state change: ${g.length} frames, median ${median(g).toFixed(1)} ms, p95 ${pct(g, 0.95).toFixed(1)} ms, worst ${Math.max(...g).toFixed(1)} ms`);
  } finally {
    await context.close();
    await server.close();
    removeDir(dir);
  }
});
