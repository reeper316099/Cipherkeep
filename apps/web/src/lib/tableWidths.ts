/**
 * Column widths for Markdown tables, kept in the note itself.
 *
 * GFM tables have no width syntax, so each resized table is followed by one HTML comment,
 * `<!--ck-cols:120,200,80-->`, in pixels. Other Markdown readers ignore it.
 */
export type Widths = (number[] | undefined)[];

const COMMENT = /^<!--ck-cols:(\d+(?:,\d+)*)-->$/;
const DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

/** Line ranges `[start, end)` of each table outside code fences, in document order. */
function tables(lines: string[]): [number, number][] {
  const found: [number, number][] = [];
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    if (/^\s*(```|~~~)/.test(l)) fence = !fence;
    if (fence || !l.includes('|')) continue;
    const next = lines[i + 1];
    if (next === undefined || !next.includes('|') || !DELIM.test(next)) continue;
    let end = i + 2;
    while (end < lines.length && lines[end]!.includes('|') && lines[end]!.trim() !== '') end++;
    found.push([i, end]);
    i = end - 1;
  }
  return found;
}

/** The table's column count, from its header row. */
const columnCount = (header: string) => header.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).length;

/** Removes the width comments and returns them, one entry per table in order. */
export function splitWidths(md: string): { md: string; widths: Widths } {
  if (!md.includes('<!--ck-cols:')) return { md, widths: [] };
  const lines = md.split('\n');
  const widths: Widths = [];
  const drop = new Set<number>();
  tables(lines).forEach(([, end], t) => {
    const blank = lines[end] === '' && COMMENT.test(lines[end + 1] ?? '');
    const at = blank ? end + 1 : end;
    const m = COMMENT.exec(lines[at] ?? '');
    if (!m) return;
    widths[t] = m[1]!.split(',').map(Number);
    drop.add(at);
    if (blank) drop.add(end);
  });
  return { md: lines.filter((_, i) => !drop.has(i)).join('\n'), widths };
}

/** Writes the width comments back after their tables. Widths for a different column count are skipped. */
export function joinWidths(md: string, widths: Widths): string {
  if (!widths.some(Boolean)) return md;
  const lines = md.split('\n');
  const out: string[] = [];
  let at = 0;
  tables(lines).forEach(([start, end], t) => {
    const w = widths[t];
    out.push(...lines.slice(at, end));
    at = end;
    if (!w || w.length !== columnCount(lines[start]!)) return;
    out.push('', `<!--ck-cols:${w.join(',')}-->`);
    if (lines[end] !== undefined && lines[end] !== '') out.push('');
  });
  out.push(...lines.slice(at));
  return out.join('\n');
}
