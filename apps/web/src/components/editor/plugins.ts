import type { Node } from '@milkdown/kit/prose/model';
import { Plugin, PluginKey } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet, type EditorView } from '@milkdown/kit/prose/view';
import { imageSchema } from '@milkdown/kit/preset/commonmark';
import { $prose, $view } from '@milkdown/kit/utils';
import { attachmentUrl } from '../../lib/attachments';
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
