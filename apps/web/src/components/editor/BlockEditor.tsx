import { CrepeBuilder } from '@milkdown/crepe/builder';
import { blockEdit } from '@milkdown/crepe/feature/block-edit';
import { codeMirror } from '@milkdown/crepe/feature/code-mirror';
import { cursor } from '@milkdown/crepe/feature/cursor';
import { linkTooltip } from '@milkdown/crepe/feature/link-tooltip';
import { listItem } from '@milkdown/crepe/feature/list-item';
import { placeholder } from '@milkdown/crepe/feature/placeholder';
import { table } from '@milkdown/crepe/feature/table';
import { toolbar } from '@milkdown/crepe/feature/toolbar';
import { commandsCtx, editorViewCtx, editorViewOptionsCtx } from '@milkdown/kit/core';
import {
  bulletListAttr,
  bulletListSchema,
  clearTextInCurrentBlockCommand,
  headingSchema,
  orderedListAttr,
  remarkPreserveEmptyLinePlugin,
  setBlockTypeCommand,
  wrapInBlockTypeCommand,
} from '@milkdown/kit/preset/commonmark';
import { TextSelection } from '@milkdown/kit/prose/state';
import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { resolveWikiLink } from '@cipherkeep/shared';
import { uploadAttachment } from '../../lib/attachments';
import { useTitleIndex } from '../../lib/entities';
import { parseWikiText } from '../../lib/markdown';
import { joinWidths, splitWidths, type Widths } from '../../lib/tableWidths';
import { joinToggles, splitToggles, type Toggles } from '../../lib/toggles';
import { openExternal } from '../MarkdownView';
import { describeWidgets } from './a11y';
import { codeTheme } from './codeTheme';
import {
  changeListener,
  columnWidths,
  markToggle,
  reloadToggles,
  snapshotToggles,
  toggleBlocks,
  imageDrop,
  imageView,
  syntaxDecorations,
} from './plugins';
import { configureSerializer } from './serialize';
import type { EditorProps } from './SourceEditor';

import '@milkdown/crepe/theme/common/prosemirror.css';
import '@milkdown/crepe/theme/common/reset.css';
import '@milkdown/crepe/theme/common/block-edit.css';
import '@milkdown/crepe/theme/common/code-mirror.css';
import '@milkdown/crepe/theme/common/cursor.css';
import '@milkdown/crepe/theme/common/link-tooltip.css';
import '@milkdown/crepe/theme/common/list-item.css';
import '@milkdown/crepe/theme/common/placeholder.css';
import '@milkdown/crepe/theme/common/table.css';
import '@milkdown/crepe/theme/common/toolbar.css';
import './editor.css';

const TOGGLE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M8 5l9 7-9 7z" fill="currentColor"/></svg>`;

/** Builds the editor; exported so tests can check the Markdown it writes. */
export function createEditor(
  root: HTMLElement,
  value: string,
  opts: {
    label: string;
    placeholder?: string;
    onDocChange(): void;
    /** Saved table column widths, and what to do after one is dragged. */
    cols?: { current: Widths };
    /** Which headings and bullets are toggles. */
    toggles?: { current: Toggles };
    onCols?(): void;
  },
): CrepeBuilder {
  const crepe = new CrepeBuilder({ root, defaultValue: value, preserveSource: true });
  crepe
    .addFeature(cursor)
    .addFeature(listItem)
    .addFeature(linkTooltip)
    .addFeature(blockEdit, {
      // Toggles are ordinary Markdown underneath: a bullet with an indented list, or a heading.
      buildMenu: (builder) => {
        const changed = opts.onCols ?? (() => {});
        const group = builder.addGroup('toggle', 'Toggle');
        group.addItem('toggle-list', {
          label: 'Toggle list',
          icon: TOGGLE_ICON,
          onRun: (ctx) => {
            const commands = ctx.get(commandsCtx);
            commands.call(clearTextInCurrentBlockCommand.key);
            commands.call(wrapInBlockTypeCommand.key, { nodeType: bulletListSchema.type(ctx) });
            const view = ctx.get(editorViewCtx);
            const { $from } = view.state.selection;
            for (let d = $from.depth; d > 0; d--) {
              if ($from.node(d).type.name !== 'list_item') continue;
              const end = $from.end(d);
              const nested = view.state.schema.nodes.bullet_list!.createAndFill();
              if (!nested) return;
              const tr = view.state.tr.insert(end, nested);
              tr.setSelection(TextSelection.create(tr.doc, $from.pos));
              markToggle(view, $from.before(d), tr);
              changed();
              view.focus();
              return;
            }
          },
        });
        group.addItem('toggle-heading', {
          label: 'Toggle heading',
          icon: TOGGLE_ICON,
          onRun: (ctx) => {
            const commands = ctx.get(commandsCtx);
            commands.call(clearTextInCurrentBlockCommand.key);
            commands.call(setBlockTypeCommand.key, {
              nodeType: headingSchema.type(ctx),
              attrs: { level: 2 },
            });
            const view = ctx.get(editorViewCtx);
            const { $from } = view.state.selection;
            if ($from.parent.type.name === 'heading') markToggle(view, $from.before());
            changed();
          },
        });
      },
    })
    .addFeature(placeholder, { text: opts.placeholder ?? 'Type / for blocks' })
    .addFeature(toolbar)
    .addFeature(table)
    .addFeature(codeMirror, { theme: codeTheme });
  crepe.editor
    .config(configureSerializer)
    .config((ctx) => {
      ctx.set(bulletListAttr.key, () => ({ role: 'list' }));
      ctx.set(orderedListAttr.key, () => ({ role: 'list' }));
    })
    .config((ctx) =>
      ctx.update(editorViewOptionsCtx, (o) => ({
        ...o,
        attributes: { class: 'md', 'aria-label': opts.label, 'aria-multiline': 'true' },
      })),
    )
    .use(imageView)
    .use(syntaxDecorations)
    .use(toggleBlocks(opts.toggles ?? { current: { h: [], l: [] } }))
    .use(columnWidths(opts.cols ?? { current: [] }, opts.onCols ?? (() => {})))
    .use(imageDrop(uploadAttachment))
    .use(changeListener(opts.onDocChange));
  // Empty lines would be written to the file as `<br />`.
  void crepe.editor.remove(remarkPreserveEmptyLinePlugin);
  return crepe;
}

/** One formatted page that is edited in place; the Markdown underneath stays the stored form. */
export default function BlockEditor(p: EditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(p);
  cb.current = p;
  const editor = useRef<CrepeBuilder | null>(null);
  /** The value the parent holds, and the editor's own rendering of it. */
  const known = useRef(p.value);
  const written = useRef('');
  /** Turning a long page back into Markdown is too slow for every keystroke. */
  const pending = useRef<number>();
  const edited = useRef(false);
  const cols = useRef<Widths>([]);
  const marks = useRef<Toggles>({ h: [], l: [] });
  /** The Markdown as saved: the editor's own text plus the table-width and toggle comments. */
  const out = (c: CrepeBuilder) =>
    joinToggles(
      joinWidths(c.getMarkdown(), cols.current),
      c.editor.action((ctx) => snapshotToggles(ctx.get(editorViewCtx).state)),
    );
  /** Tells the editor to read the toggles from `marks` again, after a note was loaded or replaced. */
  const reload = (c: CrepeBuilder) =>
    c.editor.action((ctx) => reloadToggles(ctx.get(editorViewCtx)));

  function emit() {
    window.clearTimeout(pending.current);
    pending.current = undefined;
    const md = editor.current ? out(editor.current) : undefined;
    // Opening a note must never mark it changed or rewrite it.
    if (md === undefined || md === written.current) return;
    written.current = known.current = md;
    cb.current.onChange(md);
  }
  /** Report a waiting edit now, rendered before the caller goes on. */
  function flush() {
    if (pending.current !== undefined) flushSync(emit);
  }
  const index = useTitleIndex();
  const nav = useNavigate();

  useEffect(() => {
    // Its own node per mount: creating and destroying are asynchronous.
    const root = document.createElement('div');
    host.current!.appendChild(root);
    const undescribe = describeWidgets(root);
    let gone = false;
    const initial = cb.current.value;
    const t = splitToggles(initial);
    marks.current = t.toggles;
    const split = splitWidths(t.md);
    cols.current = split.widths;
    const crepe = createEditor(root, split.md, {
      cols,
      toggles: marks,
      onCols: () => emit(),
      label: cb.current.label,
      placeholder: cb.current.placeholder,
      onDocChange: () => {
        if (!editor.current) return;
        // The first edit is reported at once, so Save is available right away.
        if (!edited.current) {
          edited.current = true;
          return emit();
        }
        window.clearTimeout(pending.current);
        pending.current = window.setTimeout(emit, 300);
      },
    });
    const creating = crepe.create().then(() => {
      if (gone) return;
      known.current = initial;
      reload(crepe);
      written.current = out(crepe);
      editor.current = crepe;
      if (cb.current.value !== initial) replace(cb.current.value);
    });
    return () => {
      gone = true;
      undescribe();
      window.clearTimeout(pending.current);
      editor.current = null;
      void creating.finally(() => crepe.destroy()).then(() => root.remove());
    };
  }, []);

  function replace(value: string) {
    const crepe = editor.current;
    if (!crepe) return;
    window.clearTimeout(pending.current);
    pending.current = undefined;
    known.current = value;
    // Not an edit: detach while the new value goes in, so it is not reported back.
    editor.current = null;
    const t = splitToggles(value);
    marks.current = t.toggles;
    const split = splitWidths(t.md);
    cols.current = split.widths;
    crepe.setMarkdown(split.md, { addToHistory: false });
    reload(crepe);
    editor.current = crepe;
    written.current = out(crepe);
    edited.current = false;
  }

  // Revert, import or a hand edit on disk.
  useEffect(() => {
    if (p.value !== known.current) replace(p.value);
  }, [p.value]);

  return (
    <div
      ref={host}
      className="block-editor"
      style={{ minHeight: p.minHeight ?? 160 }}
      onKeyDownCapture={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          e.stopPropagation();
          flush();
          cb.current.onSave?.();
        }
      }}
      onBlur={flush}
      onClickCapture={(e) => {
        const el = e.target as HTMLElement;
        const follow = e.metaKey || e.ctrlKey;
        const wiki = el.closest<HTMLElement>('[data-wiki]');
        if (wiki && follow) {
          const w = parseWikiText(wiki.dataset.wiki!);
          const hit = resolveWikiLink(index, { raw: '', target: w.target, kind: w.kind });
          if (hit) nav(`/${hit.type}/${hit.id}`);
          return;
        }
        // Never let the web view navigate away; web links open in the system browser.
        const a = el.closest('a[href]');
        if (!a) return;
        e.preventDefault();
        const href = a.getAttribute('href')!;
        if (/^(https?:|mailto:)/i.test(href) && (follow || !a.closest('.ProseMirror')))
          openExternal(href);
      }}
    />
  );
}
