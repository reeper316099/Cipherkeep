import { editorViewCtx } from '@milkdown/kit/core';
import { afterEach, describe, expect, it } from 'vitest';
import { createEditor } from '../src/components/editor/BlockEditor';

const SOURCE = `Setext title
===

See [[SSH Guide]] and [[cmd:ls|list files]].

> [!TIP]
> Tab completes.

* starred
* bullets

| command | n |
|---|---|
| [[cmd:ls\\|x]] | 2 |

---

<details>raw</details>

![shot](ck://attachments/0123abcd/a.png)
`;

let close: (() => Promise<unknown>) | undefined;
afterEach(async () => {
  await close?.();
  close = undefined;
  document.body.replaceChildren();
});

async function open(source: string) {
  const root = document.body.appendChild(document.createElement('div'));
  let changes = 0;
  const crepe = createEditor(root, source, { label: 'Body', onDocChange: () => changes++ });
  await crepe.create();
  close = () => crepe.destroy();
  const view = crepe.editor.ctx.get(editorViewCtx);
  /** Types `text` at the end of every text block that satisfies `where`. */
  const type = (text: string, where: (content: string) => boolean = () => true) => {
    const ends: number[] = [];
    view.state.doc.descendants((node, pos) => {
      if (node.isTextblock && where(node.textContent)) ends.push(pos + node.nodeSize - 1);
    });
    view.dispatch(ends.reverse().reduce((tr, end) => tr.insertText(text, end), view.state.tr));
  };
  return { crepe, view, type, changes: () => changes };
}

describe('block editor: the Markdown file stays intact', () => {
  it('gives an opened note back byte for byte, without reporting a change', async () => {
    const e = await open(SOURCE);
    expect(e.crepe.getMarkdown()).toBe(SOURCE);
    expect(e.changes()).toBe(0);
  });

  it('rewrites only the block that was edited', async () => {
    const e = await open(SOURCE);
    e.type(' Now.', (t) => t.startsWith('See'));
    expect(e.crepe.getMarkdown()).toBe(
      SOURCE.replace('[[cmd:ls|list files]].', '[[cmd:ls|list files]]. Now.'),
    );
    expect(e.changes()).toBe(1);
  });

  it('keeps wiki links and callouts readable when their own block is rewritten', async () => {
    const e = await open(SOURCE);
    e.type('!');
    const md = e.crepe.getMarkdown();
    expect(md).toContain('See [[SSH Guide]] and [[cmd:ls|list files]].!');
    expect(md).toContain('> [!TIP]\n> Tab completes.!');
    expect(md).toMatch(/\| \[\[cmd:ls\\\|x\]\]! +\|/);
    expect(md).not.toContain('\\[');
    expect(md).not.toContain('<br />');
  });

  it('formats links and callouts in place, and never loads remote content', async () => {
    const e = await open(
      '[[Nmap]] `[[code]]`\n\n> [!WARNING]\n> hot\n\n![t](http://tracker.test/p.png) [x](javascript:alert(1)) <img src=x onerror=1>',
    );
    const dom = e.view.dom;
    expect([...dom.querySelectorAll('.wikilink')].map((n) => n.textContent)).toEqual(['[[Nmap]]']);
    expect(dom.querySelector('.callout-warning')).not.toBeNull();
    expect(dom.querySelector('img[src^="http"], img[onerror], script')).toBeNull();
    expect(dom.textContent).toContain('remote image blocked');
    expect(dom.querySelector('a')?.getAttribute('href')).toBe('');
  });

  it('loads a new value from outside, such as a revert, and keeps it exact', async () => {
    const e = await open(SOURCE);
    const next = 'Other\n=====\n\n* [[A]]\n';
    e.crepe.setMarkdown(next, { addToHistory: false });
    expect(e.crepe.getMarkdown()).toBe(next);
  });
});
