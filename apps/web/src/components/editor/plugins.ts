import type { Node } from '@milkdown/kit/prose/model';
import { Plugin, PluginKey, type EditorState } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet, type EditorView } from '@milkdown/kit/prose/view';
import { imageSchema } from '@milkdown/kit/preset/commonmark';
import { $prose, $view } from '@milkdown/kit/utils';
import { attachmentUrl } from '../../lib/attachments';
import type { Widths } from '../../lib/tableWidths';
import type { Toggles } from '../../lib/toggles';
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

const TOG = new PluginKey<TogState>('CK_TOGGLES');
/** Positions of the blocks that are toggles, and of the toggles that are folded shut. Positions follow edits. */
interface TogState {
  toggled: number[];
  folded: number[];
}
type TogMeta = { type: 'fold' | 'mark'; pos: number } | { type: 'reload' };

/** Where the saved `h` and `l` numbers (nth heading, nth list item) sit in this document. */
function positionsOf(doc: Node, t: Toggles): number[] {
  const out: number[] = [];
  let h = 0;
  let l = 0;
  doc.descendants((n, pos) => {
    if (n.type.name === 'heading' && t.h.includes(h++)) out.push(pos);
    if (n.type.name === 'list_item' && t.l.includes(l++)) out.push(pos);
    return true;
  });
  return out;
}

/** The toggles in this document as the saved `h` and `l` numbers. */
export function snapshotToggles(state: EditorState): Toggles {
  const on = new Set(TOG.getState(state)?.toggled ?? []);
  const t: Toggles = { h: [], l: [] };
  let h = 0;
  let l = 0;
  state.doc.descendants((n, pos) => {
    if (n.type.name === 'heading') {
      if (on.has(pos)) t.h.push(h);
      h++;
    }
    if (n.type.name === 'list_item') {
      if (on.has(pos)) t.l.push(l);
      l++;
    }
    return true;
  });
  return t;
}

/** Makes the block at `pos` (a heading or a list item) a toggle. */
export const markToggle = (view: EditorView, pos: number, tr = view.state.tr) =>
  view.dispatch(tr.setMeta(TOG, { type: 'mark', pos } satisfies TogMeta));

/** Re-reads which blocks are toggles from `marks`, after the note was loaded or replaced. */
export const reloadToggles = (view: EditorView) =>
  view.dispatch(view.state.tr.setMeta(TOG, { type: 'reload' } satisfies TogMeta));

/**
 * Toggle headings and toggle lists get a fold arrow; plain headings and bullets do not. A toggle heading folds
 * everything under it, up to the next heading of the same or a higher level; a toggle list item folds its sub-list.
 * Folding is never saved; which blocks are toggles is (see lib/toggles.ts).
 */
export const toggleBlocks = (marks: { current: Toggles }) =>
  $prose(
    () =>
      new Plugin<TogState>({
        key: TOG,
        state: {
          init: (_, s) => ({ toggled: positionsOf(s.doc, marks.current), folded: [] }),
          apply(tr, old) {
            const move = (ps: number[]) => (tr.docChanged ? ps.map((p) => tr.mapping.map(p)) : ps);
            let toggled = move(old.toggled);
            let folded = move(old.folded);
            const meta = tr.getMeta(TOG) as TogMeta | undefined;
            if (meta?.type === 'reload') {
              toggled = positionsOf(tr.doc, marks.current);
              folded = [];
            } else if (meta?.type === 'mark') {
              if (!toggled.includes(meta.pos)) toggled = [...toggled, meta.pos];
            } else if (meta?.type === 'fold') {
              folded = folded.includes(meta.pos)
                ? folded.filter((p) => p !== meta.pos)
                : [...folded, meta.pos];
            }
            return { toggled, folded };
          },
        },
        props: {
          decorations(state) {
            const { toggled, folded } = TOG.getState(state) ?? { toggled: [], folded: [] };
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
                    if (at !== undefined)
                      view.dispatch(
                        view.state.tr.setMeta(TOG, { type: 'fold', pos: at - 1 } satisfies TogMeta),
                      );
                  });
                  return b;
                },
                { side: -1, key: `fold-${pos}-${closed}`, ignoreSelection: true },
              );
            const top: { node: Node; pos: number }[] = [];
            state.doc.forEach((node, pos) => top.push({ node, pos }));
            top.forEach(({ node, pos }, i) => {
              if (node.type.name !== 'heading' || !toggled.includes(pos)) return;
              const level = Number(node.attrs.level ?? 1);
              const closed = folded.includes(pos);
              found.push(chevron(pos, closed, 'heading'));
              if (!closed) return;
              for (const next of top.slice(i + 1)) {
                if (
                  next.node.type.name === 'heading' &&
                  Number(next.node.attrs.level ?? 1) <= level
                )
                  break;
                found.push(
                  Decoration.node(next.pos, next.pos + next.node.nodeSize, { class: 'ck-hidden' }),
                );
              }
            });
            state.doc.descendants((node, pos) => {
              if (node.type.name === 'code_block') return false;
              if (node.type.name !== 'list_item' || !toggled.includes(pos)) return true;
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

  function begin(view: EditorView, h: HTMLElement, e: MouseEvent) {
    const cellEl = h.parentElement as HTMLElement;
    // Everything is worked out from the document now. The table block may redraw its cells during the drag,
    // so the cell elements are looked up again on every move rather than held on to.
    const $p = view.state.doc.resolve(view.posAtDOM(cellEl, 0));
    const tPos = $p.before($p.depth - 2);
    const col = $p.index($p.depth - 1);
    let target = -1;
    let idx = 0;
    view.state.doc.descendants((n, pos) => {
      if (n.type.name !== 'table') return true;
      if (pos === tPos) target = idx;
      idx++;
      return false;
    });
    if (target < 0) return;
    const base = [...cellEl.parentElement!.children]
      .filter((c) => /^T[HD]$/.test(c.tagName))
      .map((c) => Math.round(c.getBoundingClientRect().width));
    const startX = e.clientX;
    document.body.style.cursor = 'col-resize';
    const move = (m: MouseEvent) => {
      const next = Math.round(Math.min(MAX_COL, Math.max(MIN_COL, base[col]! + m.clientX - startX)));
      cols.current[target] = base.map((w, i) => (i === col ? next : w));
      view.dispatch(view.state.tr.setMeta(COLS, 1));
    };
    const up = () => {
      window.removeEventListener('mousemove', move, true);
      window.removeEventListener('mouseup', up, true);
      document.body.style.cursor = '';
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
          return {
            destroy: () => {
              window.removeEventListener('mousedown', down, true);
              window.removeEventListener('mousemove', hover, true);
              document.body.style.cursor = '';
            },
          };
        },
        props: {
          decorations(state) {
            const found: Decoration[] = [];
            let t = 0;
            state.doc.descendants((table, tablePos) => {
              if (table.type.name !== 'table') return true;
              const row = table.firstChild;
              if (!row) return false;
              const w = cols.current[t++];
              if (w && row && w.length === row.childCount)
                found.push(
                  Decoration.node(tablePos, tablePos + table.nodeSize, {
                    style: `--ck-table-w:${w.reduce((a, b) => a + b, 0)}px`,
                  }),
                );
              const rowPos = tablePos + 1;
              row.forEach((cell, off, col) => {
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
                const width = w && w.length === row.childCount ? w[col] : undefined;
                if (width)
                  found.push(
                    Decoration.node(pos, pos + cell.nodeSize, {
                      style: `width:${width}px;min-width:${width}px`,
                    }),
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
