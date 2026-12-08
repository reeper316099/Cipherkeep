import type { Ctx } from '@milkdown/kit/ctx';
import { remarkStringifyOptionsCtx } from '@milkdown/kit/core';

/** The same shapes `lib/markdown.ts` reads: `[[Title]]`, `[[cmd:ls|alias]]`, but not `[[:alpha:]]`. */
export const WIKI_LINK = /\[\[(?![:!])([^\][\n]*?[^\][\n:])\]\]/g;
export const CALLOUT_MARK = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i;

/**
 * Markdown is the file on disk, so the serializer must not escape the app's own syntax: `\[\[Title]]` would stop
 * being a wiki link and `> \[!TIP]` would stop being a callout.
 */
export function configureSerializer(ctx: Ctx): void {
  ctx.update(remarkStringifyOptionsCtx, (options) => {
    const text = options.handlers!.text!;
    return {
      ...options,
      rule: '-' as const,
      handlers: {
        ...options.handlers,
        text: ((node, parent, state, info) => {
          const value: string = node.value ?? '';
          const verbatim: [number, number][] = [];
          const callout = CALLOUT_MARK.exec(value);
          if (callout && parent?.children[0] === node && state.stack.includes('blockquote'))
            verbatim.push([0, callout[0].length]);
          for (const m of value.matchAll(WIKI_LINK))
            verbatim.push([m.index, m.index + m[0].length]);
          if (!verbatim.length) return text(node, parent, state, info);

          let out = '';
          let at = 0;
          const escaped = (end: number, after: string) => {
            if (end <= at) return '';
            const part = { ...node, value: value.slice(at, end) };
            return text(part, parent, state, {
              ...info,
              before: out.slice(-1) || info.before,
              after,
            });
          };
          for (const [from, to] of verbatim) {
            out += escaped(from, '[');
            const raw = value.slice(from, to);
            // A bare pipe would end the table cell.
            out += state.stack.includes('tableCell') ? raw.replace(/\|/g, '\\|') : raw;
            at = to;
          }
          return out + escaped(value.length, info.after);
        }) as typeof text,
      },
    };
  });
}
