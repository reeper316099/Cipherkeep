import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import AdmZip from 'adm-zip';
import axe from 'axe-core';
import { mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { removeDir } from './cleanup';
import { openApp, startGo, type GoServer } from './go-app';

const FIXTURE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../fixtures/synthetic/notion-export',
);
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';
const PAGES = [
  '/',
  '/study',
  '/commands',
  '/concepts',
  '/labs',
  '/projects',
  '/log',
  '/notes',
  '/snippets',
  '/questions',
  '/graph',
  '/settings',
  '/import',
];

let server: GoServer | undefined;
let context: BrowserContext | undefined;

/** Injects axe into the page and runs the WCAG 2 A and AA rules. */
async function audit(page: Page): Promise<string[]> {
  // A theme switch eases colours over a moment; on a slow runner axe could read a colour half way between themes.
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  await page.evaluate(axe.source);
  return page.evaluate(async () => {
    const res = await (
      window as unknown as {
        axe: { run: (c: Document, o: unknown) => Promise<{ violations: AxeViolation[] }> };
      }
    ).axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } });
    return res.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
    );
  });
}
interface AxeViolation {
  id: string;
  impact?: string | null;
  nodes: { target: unknown[] }[];
}
test.afterEach(async () => {
  await context?.close().catch(() => undefined);
  await server?.close().catch(() => undefined);
});

test('a filled library, then every page passes axe in dark and light', async ({ browser }) => {
  test.setTimeout(180_000);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-a11y-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);

    // Fill the library from the synthetic Notion export, then find an imported command by search.
    const zip = new AdmZip();
    zip.addLocalFolder(FIXTURE);
    const zipDir = mkdtempSync(path.join(os.tmpdir(), 'ck-a11y-zip-'));
    const zipPath = path.join(zipDir, 'export.zip');
    writeFileSync(zipPath, zip.toBuffer());
    await page.getByRole('link', { name: 'Import and export' }).click();
    await page.getByLabel('Choose file to import').setInputFiles(zipPath);
    await page.getByRole('button', { name: 'Import', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Import report' })).toContainText('created');
    removeDir(zipDir);
    await page.keyboard.press(`${MOD}+k`);
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await palette.getByRole('combobox').fill('cp');
    await expect(palette.getByRole('option').first()).toContainText(/cp/i);
    await page.keyboard.press('Escape');

    // The skip link is the first stop from the keyboard. Start from the top of the page (closing the palette may hand
    // focus back to the last button), then press Tab; WebKit, like Safari and the macOS app, skips links on Tab unless
    // full keyboard navigation is on, and reaches them with Option/Alt+Tab instead.
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    const fromTop = async (key: string) => {
      // Focusing the body makes the next Tab start from the beginning of the document.
      await page.evaluate(() => {
        document.body.tabIndex = -1;
        document.body.focus();
        document.body.removeAttribute('tabindex');
      });
      await page.keyboard.press(key);
      return skip.evaluate((el) => el === document.activeElement);
    };
    if (!(await fromTop('Tab'))) await fromTop('Alt+Tab');
    await expect(skip).toBeFocused();

    for (const theme of ['dark', 'light'] as const) {
      await page.evaluate((t) => {
        document.documentElement.dataset.theme = t;
      }, theme);
      for (const route of PAGES) {
        await page.evaluate((r) => {
          window.location.hash = `#${r}`;
        }, route);
        await page.waitForTimeout(800);
        expect(await page.evaluate(() => window.location.hash), route).toBe(`#${route}`);
        await expect(page.locator('#main')).toBeVisible();
        const summary = await audit(page);
        expect(summary, `${theme} ${route}`).toEqual([]);
      }
    }
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    removeDir(dataDir);
  }
});
