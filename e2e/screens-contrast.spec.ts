// Every screen must stay readable in both themes: all visible text (sidebar, top bar, lists, details, forms, empty states)
// against what is really painted behind it. Uses the synthetic fixture library, never real data.
import { expect, test } from '@playwright/test';
import AdmZip from 'adm-zip';
import { mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { removeDir } from './cleanup';
import { contrastFailures } from './contrast-helper';
import { openApp, startGo } from './go-app';

const FIXTURE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/synthetic/notion-export');

test('every screen is readable in both themes', async ({ browser }) => {
  test.setTimeout(300_000);
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-screens-'));
  const server = await startGo(dataDir);
  const context = await browser.newContext({ viewport: { width: 1360, height: 860 }, reducedMotion: 'reduce' });
  try {
    const page = await openApp(context, server);
    await expect(page.getByText(/Welcome to Cipherkeep/)).toBeVisible();
    const zip = new AdmZip();
    zip.addLocalFolder(FIXTURE);
    const zipDir = mkdtempSync(path.join(os.tmpdir(), 'ck-screens-zip-'));
    const zipPath = path.join(zipDir, 'export.zip');
    writeFileSync(zipPath, zip.toBuffer());
    await page.evaluate(() => (location.hash = '#/import'));
    await page.getByLabel('Choose file to import').setInputFiles(zipPath);
    await expect(page.getByRole('region', { name: 'Import preview' })).toBeVisible();
    await page.getByRole('button', { name: 'Import', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Import report' })).toContainText('created');
    removeDir(zipDir);

    const api = <T,>(url: string) =>
      page.evaluate(async (u) => {
        const token = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
        return (await (await fetch(`/api/v1${u}`, { headers: { authorization: `Bearer ${token}` } })).json()) as T;
      }, url);
    const firstId = async (c: string) => (await api<{ items: { id: string }[] }>(`/${c}?limit=1`)).items[0]?.id;
    const routes = ['#/', '#/study', '#/commands', '#/concepts', '#/notes', '#/snippets', '#/labs', '#/projects', '#/log', '#/questions', '#/graph', '#/import', '#/settings'];
    for (const c of ['commands', 'concepts', 'notes']) {
      const id = await firstId(c);
      if (id) routes.push(`#/${c}/${id}`);
    }

    const failures: string[] = [];
    let texts = 0;
    for (const theme of ['dark', 'light']) {
      for (const hash of routes) {
        await page.evaluate((h) => (location.hash = h), hash);
        await page.waitForTimeout(700);
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
        await page.waitForTimeout(350);
        const r = await contrastFailures(page, '.app', `${theme} ${hash.replace(/\/[0-9a-f-]{8,}.*/, '/<id>')}`);
        failures.push(...r.failures);
        texts += r.texts;
      }
    }
    console.log(`screens-contrast: ${texts} texts on ${routes.length} screens × 2 themes, ${failures.length} below the ratio`);
    const unique = [...new Set(failures)];
    expect(unique, unique.join('\n')).toEqual([]);
  } finally {
    await context.close();
    await server.close();
    removeDir(dataDir);
  }
});
