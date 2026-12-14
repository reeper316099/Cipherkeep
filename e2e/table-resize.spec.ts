// A table in a concept's Notes can be resized by dragging the right edge of a header cell, and the width is saved.
import { expect, test, type BrowserContext } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo, type GoServer } from './go-app';

test.setTimeout(45_000); // fail fast: a hung editor test used to hold CI for 50 minutes

let server: GoServer | undefined;
let context: BrowserContext | undefined;

test('dragging a header cell edge resizes the column and saves the width', async ({ browser }) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-table-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);
    const md = '| Name | Meaning |\n| --- | --- |\n| ls | list |\n| cd | change dir |';
    const c = await page.evaluate(async (markdown) => {
      const t = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
      const r = await fetch('/api/v1/concepts', {
        method: 'POST',
        headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          title: 'E2E table concept',
          category: 'Bash',
          sections: [{ key: 'notes', title: 'Notes', markdown }],
        }),
      });
      return (await r.json()) as { id: string };
    }, md);
    await page.evaluate((id) => (window.location.hash = `#/concepts/${id}`), c.id);
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(page.locator('.block-editor .ProseMirror')).toBeVisible();
    await page.waitForTimeout(1500);
    // Everything about the tables as the browser sees them, so a failure says why.
    const info = await page.evaluate(() => {
      const box = (e: Element) => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return `${e.tagName.toLowerCase()}.${(e as HTMLElement).className} ${Math.round(r.width)}x${Math.round(r.height)} vis=${cs.visibility} disp=${cs.display} pos=${cs.position} ov=${cs.overflow}`;
      };
      const out: string[] = [];
      document.querySelectorAll('.block-editor table').forEach((t, i) => {
        out.push(`table ${i}: ${box(t)} parent: ${box(t.parentElement!)}`);
        t.querySelectorAll('th,td').forEach((c) => out.push(`  ${box(c)} kids=${[...c.children].map((k) => k.tagName + '.' + (k as HTMLElement).className).join(',')}`));
      });
      out.push(document.querySelector('.block-editor .milkdown-table-block')?.outerHTML.slice(0, 2500) ?? 'no table block');
      return out.join('\n');
    });
    console.log('TABLEDOM\n' + info);
    const handles = page.locator('.ck-col-resize');
    await expect(handles, info).not.toHaveCount(0);

    await expect(handles.first()).toBeVisible();
    const cell = handles.first().locator('xpath=..');
    const before = (await cell.boundingBox())!;
    const box = (await handles.first().boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    const after = (await cell.boundingBox())!;
    expect(after.width).toBeGreaterThan(before.width + 40);

    await page.getByRole('button', { name: /^Save/ }).first().click();
    const savedMarkdown = () =>
      page.evaluate(async (id) => {
        const t = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
        const r = await fetch(`/api/v1/concepts/${id}`, { headers: { authorization: `Bearer ${t}` } });
        return ((await r.json()) as { sections: { markdown: string }[] }).sections[0]!.markdown;
      }, c.id);
    await expect.poll(savedMarkdown).toMatch(/<!--ck-cols:\d+,\d+-->/);

    // Reopened, the column is still that wide.
    await page.reload();
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const again = page.locator('.ck-col-resize').first().locator('xpath=..');
    await expect.poll(async () => (await again.boundingBox())?.width ?? 0).toBeGreaterThan(before.width + 40);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});

test('plain headings are not toggles; the slash menu makes toggle headings and toggle lists, and they are saved', async ({
  browser,
}) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-toggle-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);
    const c = await page.evaluate(async () => {
      const t = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
      const r = await fetch('/api/v1/concepts', {
        method: 'POST',
        headers: { authorization: `Bearer ${t}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          title: 'E2E toggle concept',
          category: 'Bash',
          sections: [{ key: 'notes', title: 'Notes', markdown: '## Plain heading\n\nsome text\n\n- plain bullet\n  - child' }],
        }),
      });
      return (await r.json()) as { id: string };
    });
    await page.evaluate((id) => (window.location.hash = `#/concepts/${id}`), c.id);
    // Read mode: nothing is a toggle yet.
    await expect(page.getByText('some text')).toBeVisible();
    await expect(page.locator('.ck-fold')).toHaveCount(0);
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(page.locator('.block-editor .ProseMirror')).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.locator('.block-editor .ck-fold')).toHaveCount(0);

    // A toggle heading from the slash menu, with a line under it.
    await page.locator('.block-editor .ProseMirror').click();
    await page.keyboard.press(`${process.platform === 'darwin' ? 'Meta' : 'Control'}+End`);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await page.keyboard.type('/Toggle');
    await expect(page.getByText('Toggle list', { exact: true })).toBeVisible();
    await page.getByText('Toggle heading', { exact: true }).click();
    await page.keyboard.type('Mine');
    await page.keyboard.press('Enter');
    await page.keyboard.type('under it');
    await expect(page.locator('.block-editor .ck-fold')).toHaveCount(1);
    await page.locator('.block-editor .ck-fold').first().click();
    await expect(page.locator('.block-editor .ck-hidden')).toHaveCount(1);

    await page.getByRole('button', { name: /^Save/ }).first().click();
    const saved = () =>
      page.evaluate(async (id) => {
        const t = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
        const r = await fetch(`/api/v1/concepts/${id}`, { headers: { authorization: `Bearer ${t}` } });
        return ((await r.json()) as { sections: { markdown: string }[] }).sections[0]!.markdown;
      }, c.id);
    await expect.poll(saved).toMatch(/<!--ck-toggles:h1-->/);

    // Reopened and read: only that one heading has an arrow.
    await page.reload();
    await expect(page.getByText('under it')).toBeVisible();
    await expect(page.locator('.ck-fold')).toHaveCount(1);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});

test('a concept source is saved, searchable and has its own tab; the chapter stays out of the list', async ({
  browser,
}) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-source-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);
    const make = (title: string, extra: Record<string, string>) =>
      page.evaluate(
        async ([t, e]) => {
          const tok = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
          const r = await fetch('/api/v1/concepts', {
            method: 'POST',
            headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' },
            body: JSON.stringify({ title: t, category: 'Bash', ...(e as object) }),
          });
          return (await r.json()) as { id: string };
        },
        [title, extra] as const,
      );
    await make('Pipes', { source: 'The Linux Command Line', chapter: 'Chapter 6' });
    await make('Quoting', { source: 'The Linux Command Line', chapter: 'Chapter 7' });
    const loose = await make('Loose idea', {});
    await page.evaluate((id) => (window.location.hash = `#/concepts/${id}`), loose.id);
    await expect(page.getByRole('tab', { name: /The Linux Command Line/ })).toBeVisible();
    await expect(page.getByRole('tab', { name: /No source/ })).toBeVisible();
    await page.getByRole('tab', { name: /The Linux Command Line/ }).click();
    await expect(page.getByText('Chapter 6')).toHaveCount(0);
    await expect(page.getByRole('option', { name: /Pipes/ })).toBeVisible();
    await expect(page.getByRole('option', { name: /Loose idea/ })).toHaveCount(0);
    await page.getByRole('tab', { name: /^All/ }).click();
    await page.getByLabel('Search concepts').fill('linux command');
    await expect(page.getByRole('option', { name: /Quoting/ })).toBeVisible();
    await expect(page.getByRole('option', { name: /Loose idea/ })).toHaveCount(0);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});
