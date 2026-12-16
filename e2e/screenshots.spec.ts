// Takes screenshots of every screen in both themes, for reviewing visual changes. It does nothing unless CK_SHOTS names an
// output folder (the "Screenshots" workflow sets it), so the normal end-to-end run skips it. Only invented demo data is
// shown: the synthetic Notion export in fixtures/synthetic plus a few made-up items created below.
import { expect, test, type Page } from '@playwright/test';
import AdmZip from 'adm-zip';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { removeDir } from './cleanup';
import { openApp, startGo } from './go-app';

const OUT = process.env.CK_SHOTS;
const FIXTURE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../fixtures/synthetic/notion-export',
);
const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';

const DEMO_NOTE = `# Segmenting a home network

A short, invented example note for screenshots.

> [!TIP]
> Put smart-home gadgets on their own VLAN, away from your laptops.

## Checklist

- [x] Change the router's default password
- [ ] Create a guest network
- [ ] Review open ports

| Port | Service | Notes |
| ---- | ------- | ----- |
| 22   | SSH     | keys only |
| 443  | HTTPS   | normal web traffic |

\`\`\`bash
nmap -sV 192.0.2.10
\`\`\`
`;

async function api<T = unknown>(page: Page, method: string, url: string, body?: unknown) {
  return page.evaluate(
    async ({ method, url, body }) => {
      const token = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
      const r = await fetch(`/api/v1${url}`, {
        method,
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return (await r.json()) as T;
    },
    { method, url, body },
  );
}

test('screenshots of every screen', async ({ browser, browserName }) => {
  test.skip(!OUT, 'set CK_SHOTS to take screenshots');
  test.setTimeout(600_000);
  const dir = path.join(OUT!, browserName);
  mkdirSync(dir, { recursive: true });
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-shots-'));
  const server = await startGo(dataDir);
  const context = await browser.newContext({
    viewport: { width: 1360, height: 860 },
    reducedMotion: 'reduce',
  });
  try {
    const page = await openApp(context, server);
    await expect(page.getByText(/Welcome to Cipherkeep/)).toBeVisible();

    // Toasts from the demo-data setup would sit in every picture.
    await page.addStyleTag({ content: '.toasts{display:none!important}' });
    let n = 0;
    const shot = async (name: string) => {
      for (const theme of ['dark', 'light'] as const) {
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
        await page.waitForTimeout(350);
        await page.screenshot({
          path: path.join(dir, `${String(++n).padStart(2, '0')}-${name}-${theme}.png`),
          animations: 'disabled',
        });
      }
    };
    const go = async (hash: string) => {
      await page.evaluate((h) => (window.location.hash = h), hash);
      await page.waitForTimeout(700);
    };

    // An empty library: what a first launch looks like.
    await shot('empty-home');
    await go('#/commands');
    await shot('empty-commands');

    // Demo data.
    const zip = new AdmZip();
    zip.addLocalFolder(FIXTURE);
    const zipDir = mkdtempSync(path.join(os.tmpdir(), 'ck-shots-zip-'));
    const zipPath = path.join(zipDir, 'export.zip');
    writeFileSync(zipPath, zip.toBuffer());
    await go('#/import');
    await shot('import');
    await page.getByLabel('Choose file to import').setInputFiles(zipPath);
    await expect(page.getByRole('region', { name: 'Import preview' })).toBeVisible();
    await shot('import-preview');
    await page.getByRole('button', { name: 'Import', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Import report' })).toContainText('created');
    removeDir(zipDir);
    await shot('import-report');

    await api(page, 'POST', '/notes', {
      title: 'Segmenting a home network',
      folder: 'guides/networking',
      kind: 'guide',
      tags: ['networking', 'home-lab'],
      markdown: DEMO_NOTE,
    });
    await api(page, 'POST', '/projects', {
      title: 'Harden the home router',
      status: 'In progress',
      notes: 'Update firmware, then turn off remote administration.',
    });
    await api(page, 'POST', '/snippets', {
      title: 'Quick port scan',
      language: 'bash',
      code: 'nmap -sV -p 1-1024 192.0.2.10',
      description: 'Service versions on the first 1024 ports of a lab machine.',
    });
    await api(page, 'POST', '/log', {
      title: 'Subnets and the hosts file',
      date: '2026-01-15',
      timeSpentMin: 45,
      topics: ['networking', 'dns'],
      keyTakeaway: 'A /24 holds 254 usable hosts.',
      body: '## Learned\n\n- how CIDR masks split a network\n- what /etc/hosts overrides\n',
    });

    const first = async (collection: string) =>
      (await api<{ items: { id: string }[] }>(page, 'GET', `/${collection}?limit=1`)).items[0]?.id;

    for (const [hash, name] of [
      ['#/', 'home'],
      ['#/commands', 'commands'],
      ['#/concepts', 'concepts'],
      ['#/labs', 'labs'],
      ['#/projects', 'projects'],
      ['#/log', 'log'],
      ['#/notes', 'notes'],
      ['#/snippets', 'snippets'],
      ['#/questions', 'questions'],
      ['#/graph', 'graph'],
      ['#/study', 'review'],
      ['#/settings', 'settings'],
    ] as const) {
      await go(hash);
      await shot(name);
    }
    for (const c of ['commands', 'concepts', 'labs', 'projects', 'log', 'notes', 'snippets']) {
      const id = await first(c);
      if (!id) continue;
      await go(`#/${c}/${id}`);
      await page.waitForTimeout(500);
      await shot(`${c}-detail`);
    }

    // The block editor on a note with a callout, a table and code.
    const demo = (await api<{ items: { id: string; title: string }[] }>(page, 'GET', '/notes')).items.find(
      (i) => i.title === 'Segmenting a home network',
    );
    if (demo) {
      await go(`#/notes/${demo.id}`);
      await page.waitForTimeout(1500);
      await shot('note-editor');
    }

    // Overlays and a study session.
    await go('#/commands');
    await page.keyboard.press(`${MOD}+k`);
    await page.getByRole('dialog', { name: 'Command palette' }).getByRole('combobox').fill('ls');
    await page.waitForTimeout(400);
    await shot('palette');
    await page.keyboard.press('Escape');
    await go('#/study');
    await page.getByRole('button', { name: /Start review/ }).click();
    await page.waitForTimeout(600);
    await shot('review-session');
    await page.keyboard.press('Escape');

    if (process.env.VITE_GALLERY === '1') {
      await go('#/gallery');
      await shot('gallery');
    }

    // Small window and a large one.
    for (const [w, h, label] of [
      [900, 700, 'small'],
      [1920, 1080, 'large'],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await go('#/');
      await shot(`home-${label}`);
      await go('#/commands');
      await shot(`commands-${label}`);
    }
  } finally {
    await context.close().catch(() => undefined);
    await server.close().catch(() => undefined);
    removeDir(dataDir);
  }
});
