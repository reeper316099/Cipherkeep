// Feature-parity safety net for the redesign (docs/redesign/PARITY.md). It does not check how anything looks; it checks
// that every screen can still be reached and every main flow still works, whatever the layout becomes. Invented data only.
// If a redesign renames a sidebar link or moves a control, update the name here on purpose, in the same commit.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo, type GoServer } from './go-app';

const MOD = process.platform === 'darwin' ? 'Meta' : 'Control';

/** Every screen: the name of its sidebar link and the address it opens. */
const SCREENS: [name: string, route: string][] = [
  ['Home', '/'],
  ['Review', '/study'],
  ['Commands', '/commands'],
  ['Concepts', '/concepts'],
  ['Labs', '/labs'],
  ['Projects', '/projects'],
  ['Learning log', '/log'],
  ['Notes and guides', '/notes'],
  ['Snippets', '/snippets'],
  ['Questions', '/questions'],
  ['Graph', '/graph'],
  ['Import and export', '/import'],
  ['Settings', '/settings'],
];

let server: GoServer | undefined;
let context: BrowserContext | undefined;
test.afterEach(async () => {
  await context?.close().catch(() => undefined);
  await server?.close().catch(() => undefined);
  context = server = undefined;
});

/** Creates an item through the API (setup only; the flows under test are done through the UI). */
async function seed(page: Page, collection: string, body: Record<string, unknown>): Promise<{ id: string }> {
  return page.evaluate(
    async ([c, b]) => {
      const t = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
      const r = await fetch(`/api/v1/${c as string}`, {
        method: 'POST',
        headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' },
        body: JSON.stringify(b),
      });
      if (!r.ok) throw new Error(`seed ${c as string}: ${r.status} ${await r.text()}`);
      return r.json();
    },
    [collection, body] as const,
  );
}

test('every screen opens from the sidebar, without errors', async ({ browser }) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-parity-'));
  const problems: string[] = [];
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);
    page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && problems.push(`console error: ${m.text()}`));

    for (const [name, route] of SCREENS) {
      await page.getByRole('link', { name, exact: true }).first().click();
      await expect.poll(() => page.evaluate(() => window.location.hash), name).toBe(`#${route}`);
      await expect(page.locator('#main')).toBeVisible();
      // The error screen means a screen crashed while drawing.
      await expect(page.getByText('This screen hit a problem')).toHaveCount(0);
    }
    // An address with no screen says so and offers a way home.
    await page.evaluate(() => (window.location.hash = '#/no-such-screen'));
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Go to Home' }).click();
    expect(problems).toEqual([]);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});

test('the main flows still work: archive and undo, delete dialog, help, theme and density', async ({
  browser,
}) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-parity-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);

    // --- commands: archive a command, then undo ---
    const cmd = await seed(page, 'commands', { name: 'e2eparity', syntax: 'e2eparity [file]' });
    await page.evaluate((id) => (window.location.hash = `#/commands/${id}`), cmd.id);
    await page.getByRole('button', { name: 'Archive command' }).click();
    await expect(page.getByText('Archived e2eparity')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await page.evaluate((id) => (window.location.hash = `#/commands/${id}`), cmd.id);
    await expect(page.getByRole('button', { name: 'Archive command' })).toBeVisible();

    // --- delete asks first, names the item, and Cancel keeps it ---
    const snip = await seed(page, 'snippets', { title: 'E2E parity snippet', code: 'echo hi', language: 'bash' });
    await page.evaluate((id) => (window.location.hash = `#/snippets/${id}`), snip.id);
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    const ask = page.getByRole('dialog', { name: 'Delete E2E parity snippet?' });
    await expect(ask).toContainText('cannot be undone');
    await ask.getByRole('button', { name: 'Cancel' }).click();
    await expect(ask).toHaveCount(0);
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.getByRole('dialog', { name: 'Delete E2E parity snippet?' }).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('Deleted E2E parity snippet')).toBeVisible();

    // --- keyboard: the help dialog opens with ? and closes with Escape ---
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await page.keyboard.press('?');
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toHaveCount(0);

    // --- the palette opens with the shortcut and jumps to a screen ---
    await page.keyboard.press(`${MOD}+k`);
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await palette.getByRole('combobox').fill('settings');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.location.hash)).toBe('#/settings');

    // --- theme and density are remembered across a reload ---
    await page.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Light' }).click();
    await page.getByRole('group', { name: 'Density' }).getByRole('button', { name: 'Compact' }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
    await page.reload();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('light');
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.density)).toBe('compact');

    // --- Home offers a way into review ---
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Start review' })).toHaveAttribute('href', /study/);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});

test('the rail opens and closes and is remembered, the jump bar opens search, Labs filter by platform and type', async ({
  browser,
}) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-parity-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);

    // --- sidebar: open by default (names shown), collapses to icons, and stays collapsed after a reload ---
    const home = page.getByRole('link', { name: 'Home', exact: true });
    await expect(home.locator('span').first()).toBeVisible();
    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await expect(home.locator('span').first()).toBeHidden();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
    await page.getByRole('button', { name: 'Expand sidebar' }).click();
    await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible();

    // --- jump bar opens the palette ---
    await page.getByRole('button', { name: 'Open command palette' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    // --- labs: a tab per platform, a sub tab per type ---
    await seed(page, 'labs', { title: 'E2E web lab', platform: 'picoCTF', domain: 'Web', difficulty: 'Easy' });
    await seed(page, 'labs', { title: 'E2E crypto lab', platform: 'picoCTF', domain: 'Crypto', difficulty: 'Easy' });
    await seed(page, 'labs', { title: 'E2E room', platform: 'TryHackMe', domain: 'Linux', difficulty: 'Easy' });
    await page.evaluate(() => (window.location.hash = '#/labs'));
    await expect(page.getByText('E2E web lab')).toBeVisible();
    await expect(page.getByText('E2E room')).toBeVisible();
    await page.getByRole('tab', { name: /^picoCTF/ }).click();
    await expect(page.getByText('E2E room')).toHaveCount(0);
    await page.getByRole('tab', { name: /^Crypto/ }).click();
    await expect(page.getByText('E2E crypto lab')).toBeVisible();
    await expect(page.getByText('E2E web lab')).toHaveCount(0);
    await page.getByRole('tab', { name: /^All types/ }).click();
    await expect(page.getByText('E2E web lab')).toBeVisible();
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});
