import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';

/** Code blocks inside the page follow the app theme, light or dark. */
export const codeTheme = [
  EditorView.contentAttributes.of({ 'aria-label': 'Code block' }),
  EditorView.theme({
    '&': { backgroundColor: 'transparent', color: 'var(--text)', fontSize: '13px' },
    '.cm-content': { fontFamily: 'var(--mono)', caretColor: 'var(--accent)' },
    '.cm-cursor': { borderLeftColor: 'var(--accent)' },
    '.cm-gutters': { display: 'none' },
    '.cm-activeLine': { backgroundColor: 'transparent' },
    '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
      background: 'var(--selection) !important',
    },
  }),
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: t.keyword, color: 'var(--secondary)' },
      { tag: [t.string, t.attributeName], color: 'var(--success)' },
      { tag: [t.number, t.bool], color: 'var(--warning)' },
      { tag: t.comment, color: 'var(--text-faint)', fontStyle: 'italic' },
    ]),
  ),
];
