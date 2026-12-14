// A table in a concept's Notes can be resized by dragging the right edge of a header cell, and the width is saved.
import { expect, test, type BrowserContext } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { removeDir } from './cleanup';
import { openApp, startGo, type GoServer } from './go-app';

let server: GoServer | undefined;
let context: BrowserContext | undefined;

test('dragging a header cell edge resizes the column and saves the width', async ({ browser }) => {
  const dataDir = mkdtempSync(path.join(os.tmpdir(), 'ck-table-'));
  try {
    server = await startGo(dataDir);
    context = await browser.newContext();
    const page = await openApp(context, server);
    const logs: string[] = [];
    page.on('console', (m) => logs.push(m.text().slice(0, 200)));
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
    const hit = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x!, y!); return e ? `${e.tagName}.${(e as HTMLElement).className}` : 'none'; }, [box.x + box.width / 2, box.y + box.height / 2]);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 6 });
    const mid = await page.evaluate(() => `cursor=${document.body.style.cursor}`);
    await page.mouse.up();
    const dbg = await page.evaluate(() => { const h = document.querySelector('.ck-col-resize')!; const c = h.parentElement as HTMLElement; const t = c.closest('table')!; return `rowKids=${[...c.parentElement!.children].map((k) => k.tagName).join('/')} cellStyle=[${c.getAttribute('style')}] tableLayout=${getComputedStyle(t).tableLayout} tableW=${t.getBoundingClientRect().width} cellW=${c.getBoundingClientRect().width} cellCSSwidth=${getComputedStyle(c).width}`; });
    console.log(`DRAGDBG hit=${hit} ${mid} ${dbg} logs=${logs.join(' | ')} trace=${await page.evaluate(() => document.body.dataset.ckColTrace ?? 'none')} err=${await page.evaluate(() => document.body.dataset.ckColError ?? 'none')}`);
    const after = (await cell.boundingBox())!;
    expect(after.width, `hit=${hit} ${mid} ${dbg}`).toBeGreaterThan(before.width + 40);

    await page.getByRole('button', { name: /^Save/ }).first().click();
    const saved = await page.evaluate(async (id) => {
      const t = (window as unknown as { cipherkeep: { token: string } }).cipherkeep.token;
      const r = await fetch(`/api/v1/concepts/${id}`, { headers: { authorization: `Bearer ${t}` } });
      return (await r.json()) as { sections: { markdown: string }[] };
    }, c.id);
    expect(saved.sections[0]!.markdown).toMatch(/<!--ck-cols:\d+,\d+-->/);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});

test('the slash menu offers Toggle list and Toggle heading, and a toggle list folds', async ({ browser }) => {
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
        body: JSON.stringify({ title: 'E2E toggle concept', category: 'Bash' }),
      });
      return (await r.json()) as { id: string };
    });
    await page.evaluate((id) => (window.location.hash = `#/concepts/${id}`), c.id);
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.locator('.block-editor .ProseMirror').click();
    await page.keyboard.type('/Toggle');
    await expect(page.getByText('Toggle heading', { exact: true })).toBeVisible();
    await expect(page.getByText('Toggle list', { exact: true })).toBeVisible();
    await page.getByText('Toggle list', { exact: true }).click();
    await page.keyboard.type('Parent');
    await expect(page.locator('.block-editor .ck-fold').first()).toBeVisible();
    await page.locator('.block-editor .ck-fold').first().click();
    await expect(page.locator('.block-editor .ck-folded')).toHaveCount(1);
  } finally {
    await context?.close().catch(() => undefined);
    await server?.close().catch(() => undefined);
    context = server = undefined;
    removeDir(dataDir);
  }
});
