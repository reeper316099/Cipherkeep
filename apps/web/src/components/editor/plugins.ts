import type { Node } from '@milkdown/kit/prose/model';
import { Plugin, PluginKey } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet, type EditorView } from '@milkdown/kit/prose/view';
import { imageSchema } from '@milkdown/kit/preset/commonmark';
import { $prose, $view } from '@milkdown/kit/utils';
import { attachmentUrl } from '../../lib/attachments';
import type { Widths } from '../../lib/tableWidths';
import { CALLOUT_MARK, WIKI_LINK } from './serialize';

/** Styles `[[wiki links]]` and `> [!TIP]` callouts where they are typed, without changing the text. */
function decorate(doc: Node): DecorationSet {
  const found: Decoration[] = [];
  doc.descendants((node, pos, parent) => {
    if (node.type.name === 'code_block') return false;
    if (node.type.name === 'blockquote') {
      const m = CALLOUT_MARK.exec(node.firstChild?.textContent ?? '');
      if (m) {
        // The marker starts two positions in: past the quote and its paragraph.
        found.push(Decoration.inline(pos + 2, pos + 2 + m[0].length, { class: 'callout-mark' }));
        found.push(
          Decoration.node(pos, pos + node.nodeSize, {
            class: `callout callout-${m[1]!.toLowerCase()}`,
          }),
        );
      }
    }
    if (node.isText && !node.marks.some((k) => k.type.name === 'inlineCode') && parent) {
      for (const m of node.text!.matchAll(WIKI_LINK))
        found.push(
          Decoration.inline(pos + m.index, pos + m.index + m[0].length, {
            class: 'wikilink',
            'data-wiki': m[1]!,
            title: 'Cmd or Ctrl + click to open',
          }),
        );
    }
    return true;
  });
  return DecorationSet.create(doc, found);
}

export const syntaxDecorations = $prose(
  () =>
    new Plugin({
      key: new PluginKey('CK_SYNTAX'),
      state: {
        init: (_, s) => decorate(s.doc),
        apply: (tr, old) => (tr.docChanged ? decorate(tr.doc) : old),
      },
      props: {
        decorations(state) {
          return this.getState(state);
        },
      },
    }),
);

/** Calls `onDocChange` in the same tick as the edit, so an immediate save never writes a stale body. */
export const changeListener = (onDocChange: () => void) =>
  $prose(
    () =>
      new Plugin({
        key: new PluginKey('CK_CHANGE'),
        view: () => ({
          update: (view, prev) => {
            if (!view.state.doc.eq(prev.doc)) onDocChange();
          },
        }),
      }),
  );

/** Pasted or dropped images become local attachments. */
export const imageDrop = (upload: (file: File) => Promise<string>) => {
  const insert = (view: EditorView, files: FileList | undefined) => {
    const file = [...(files ?? [])].find((f) => f.type.startsWith('image/'));
    if (!file) return false;
    void upload(file).then((src) => {
      const type = view.state.schema.nodes.image!;
      view.dispatch(view.state.tr.replaceSelectionWith(type.create({ src })).scrollIntoView());
    });
    return true;
  };
  return $prose(
    () =>
      new Plugin({
        key: new PluginKey('CK_IMAGES'),
        props: {
          handlePaste: (view, e) => insert(view, e.clipboardData?.files),
          handleDrop: (view, e) => insert(view, (e as DragEvent).dataTransfer?.files),
        },
      }),
  );
};

/** Images come only from local attachments; anything else is shown as blocked and never requested. */
export const imageView = $view(imageSchema.node, () => (node) => {
  const dom = document.createElement('span');
  const src = String(node.attrs.src ?? '');
  const alt = String(node.attrs.alt ?? '');
  const note = (text: string) => {
    dom.className = 'img-blocked';
    dom.textContent = text;
  };
  if (!src.startsWith('ck://attachments/')) note(`[remote image blocked: ${alt || 'image'}]`);
  else {
    note('loading image…');
    attachmentUrl(src).then(
      (url) => {
        const img = document.createElement('img');
        img.src = url;
        img.alt = alt;
        img.className = 'md-img';
        dom.className = '';
        dom.replaceChildren(img);
      },
      () => note(`[image unavailable: ${alt || 'attachment'}]`),
    );
  }
  return { dom, ignoreMutation: () => true };
});

const FOLD = new PluginKey<number[]>('CK_FOLD');
const isList = (n: Node) => n.type.name === 'bullet_list' || n.type.name === 'ordered_list';

/** Draws a chevron on every list item that has a nested list; folding hides the children and is never saved. */
export const foldableLists = $prose(
  () =>
    new Plugin<number[]>({
      key: FOLD,
      state: {
        init: () => [],
        apply(tr, folded) {
          const toggle = tr.getMeta(FOLD) as { pos: number } | undefined;
          const mapped = tr.docChanged ? folded.map((p) => tr.mapping.map(p)) : folded;
          if (!toggle) return mapped;
          return mapped.includes(toggle.pos)
            ? mapped.filter((p) => p !== toggle.pos)
            : [...mapped, toggle.pos];
        },
      },
      props: {
        decorations(state) {
          const folded = FOLD.getState(state) ?? [];
          const found: Decoration[] = [];
          const chevron = (pos: number, closed: boolean, what: string) =>
            Decoration.widget(
              pos + 1,
              (view, getPos) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'ck-fold';
                b.contentEditable = 'false';
                b.setAttribute('aria-label', `${closed ? 'Expand' : 'Collapse'} ${what}`);
                b.setAttribute('aria-expanded', String(!closed));
                b.textContent = closed ? '▸' : '▾';
                b.addEventListener('mousedown', (e) => e.preventDefault());
                b.addEventListener('click', () => {
                  const at = getPos();
                  if (at !== undefined) view.dispatch(view.state.tr.setMeta(FOLD, { pos: at - 1 }));
                });
                return b;
              },
              { side: -1, key: `fold-${pos}-${closed}`, ignoreSelection: true },
            );
          // Headings fold everything under them, up to the next heading of the same or a higher level.
          const top: { node: Node; pos: number }[] = [];
          state.doc.forEach((node, pos) => top.push({ node, pos }));
          top.forEach(({ node, pos }, i) => {
            if (node.type.name !== 'heading') return;
            const level = Number(node.attrs.level ?? 1);
            const closed = folded.includes(pos);
            found.push(chevron(pos, closed, 'heading'));
            if (!closed) return;
            for (const next of top.slice(i + 1)) {
              if (next.node.type.name === 'heading' && Number(next.node.attrs.level ?? 1) <= level)
                break;
              found.push(
                Decoration.node(next.pos, next.pos + next.node.nodeSize, { class: 'ck-hidden' }),
              );
            }
          });
          // List items with a nested list fold their children.
          state.doc.descendants((node, pos) => {
            if (node.type.name === 'code_block') return false;
            if (node.type.name !== 'list_item') return true;
            let nested = false;
            node.forEach((c) => {
              if (isList(c)) nested = true;
            });
            if (!nested) return true;
            const closed = folded.includes(pos);
            if (closed)
              found.push(Decoration.node(pos, pos + node.nodeSize, { class: 'ck-folded' }));
            found.push(chevron(pos, closed, 'list item'));
            return true;
          });
          return DecorationSet.create(state.doc, found);
        },
      },
    }),
);

const COLS = new PluginKey('CK_COLS');
const MIN_COL = 48;
const MAX_COL = 900;

/**
 * Dragging the right edge of a header cell resizes its column. Widths live in `cols` (one entry per
 * table) and `onChange` runs after each drag so the note can be saved.
 */
export const columnWidths = (cols: { current: Widths }, onChange: () => void) => {
  const overHandle = (view: EditorView, e: MouseEvent) =>
    [...view.dom.querySelectorAll<HTMLElement>('.ck-col-resize')].find((h) => {
      const r = h.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });

  /** Puts the saved widths on the header cells. Done on the DOM after each update, since the table block redraws its cells. */
  function apply(view: EditorView) {
    let t = 0;
    view.state.doc.descendants((table, tablePos) => {
      if (table.type.name !== 'table') return true;
      const w = cols.current[t++];
      const row = table.firstChild;
      if (!row || !w || w.length !== row.childCount) return false;
      row.forEach((_cell, off, col) => {
        const el = view.nodeDOM(tablePos + 2 + off);
        if (el instanceof HTMLElement && w[col]) el.style.width = el.style.minWidth = `${w[col]}px`;
      });
      return false;
    });
  }

  function begin(view: EditorView, h: HTMLElement, e: MouseEvent) {
    const cellEl = h.parentElement as HTMLElement;
    const trace = (t: string) => (document.body.dataset.ckColTrace = `${document.body.dataset.ckColTrace ?? ''}${t};`);
    trace('begin');
    // Found now, from the DOM: the widget's own position can be gone by the time the drag ends.
    const at = view.posAtDOM(cellEl, 0);
    const startX = e.clientX;
    const startW = cellEl.getBoundingClientRect().width;
    document.body.style.cursor = 'col-resize';
    const move = (m: MouseEvent) => {
      const next = Math.min(MAX_COL, Math.max(MIN_COL, startW + m.clientX - startX));
      cellEl.style.width = cellEl.style.minWidth = `${Math.round(next)}px`;
      trace('m');
    };
    const up = () => {
      try {
        finish();
      } catch (err) {
        document.body.dataset.ckColError = String(err);
      }
    };
    const finish = () => {
      window.removeEventListener('mousemove', move, true);
      window.removeEventListener('mouseup', up, true);
      document.body.style.cursor = '';
      trace(`up at=${at}`);
      const $p = view.state.doc.resolve(at);
      const tPos = $p.before($p.depth - 2);
      const col = $p.index($p.depth - 1);
      let idx = 0;
      let target = -1;
      view.state.doc.descendants((n, pos) => {
        if (n.type.name !== 'table') return true;
        if (pos === tPos) target = idx;
        idx++;
        return false;
      });
      trace(`t=${target} col=${col}`);
      if (target < 0) return;
      const all = [...cellEl.parentElement!.children]
        .filter((c) => /^T[HD]$/.test(c.tagName))
        .map((c) =>
        Math.round((c as HTMLElement).getBoundingClientRect().width),
      );
      all[col] = Math.round(cellEl.getBoundingClientRect().width);
      cols.current[target] = all;
      view.dispatch(view.state.tr.setMeta(COLS, 1));
      apply(view);
      onChange();
    };
    window.addEventListener('mousemove', move, true);
    window.addEventListener('mouseup', up, true);
  }

  return $prose(
    () =>
      new Plugin({
        key: COLS,
        // The table block draws its own handles on the same borders, so the drag is caught before they see it.
        view: (view) => {
          const down = (e: MouseEvent) => {
            const h = e.button === 0 ? overHandle(view, e) : undefined;
            if (!h) return;
            e.preventDefault();
            e.stopPropagation();
            begin(view, h, e);
          };
          const hover = (e: MouseEvent) => {
            if (e.buttons) return;
            document.body.style.cursor = overHandle(view, e) ? 'col-resize' : '';
          };
          window.addEventListener('mousedown', down, true);
          window.addEventListener('mousemove', hover, true);
          const later = window.requestAnimationFrame(() => apply(view));
          return {
            update: (v) => apply(v),
            destroy: () => {
              window.cancelAnimationFrame(later);
              window.removeEventListener('mousedown', down, true);
              window.removeEventListener('mousemove', hover, true);
              document.body.style.cursor = '';
            },
          };
        },
        props: {
          decorations(state) {
            const found: Decoration[] = [];
            state.doc.descendants((table, tablePos) => {
              if (table.type.name !== 'table') return true;
              const row = table.firstChild;
              if (!row) return false;
              const rowPos = tablePos + 1;
              row.forEach((_cell, off) => {
                const pos = rowPos + 1 + off;
                found.push(
                  Decoration.widget(
                    pos + 1,
                    () => {
                      const h = document.createElement('div');
                      h.className = 'ck-col-resize';
                      h.contentEditable = 'false';
                      h.title = 'Drag to resize the column';
                      return h;
                    },
                    { side: -1, key: `col-${pos}`, ignoreSelection: true },
                  ),
                );
              });
              return false;
            });
            return DecorationSet.create(state.doc, found);
          },
        },
      }),
  );
};
