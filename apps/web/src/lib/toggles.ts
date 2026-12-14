/**
 * Which headings and bullets are toggles (they get a fold arrow); every other block is plain.
 *
 * Markdown has no toggle syntax, so the choice is kept in one HTML comment at the end of the note,
 * `<!--ck-toggles:h1,h4,l2-->`: the 1st... counted from 0, `h` for the nth heading and `l` for the nth list item
 * in reading order. Other Markdown readers ignore the comment.
 */
export interface Toggles {
  h: number[];
  l: number[];
}

const LINE = /^<!--ck-toggles:((?:[hl]\d+)(?:,[hl]\d+)*)?-->$/;

export function splitToggles(md: string): { md: string; toggles: Toggles } {
  const none: Toggles = { h: [], l: [] };
  if (!md.includes('<!--ck-toggles:')) return { md, toggles: none };
  const trail = /\n*$/.exec(md)![0];
  const lines = md.slice(0, md.length - trail.length).split('\n');
  const m = LINE.exec(lines[lines.length - 1] ?? '');
  if (!m) return { md, toggles: none };
  const toggles: Toggles = { h: [], l: [] };
  for (const t of (m[1] ?? '').split(',').filter(Boolean))
    toggles[t[0] as 'h' | 'l'].push(Number(t.slice(1)));
  lines.pop();
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return { md: lines.join('\n') + (trail ? '\n' : ''), toggles };
}

export function joinToggles(md: string, t: Toggles): string {
  if (!t.h.length && !t.l.length) return md;
  const trail = /\n*$/.exec(md)![0];
  const body = md.slice(0, md.length - trail.length);
  const tokens = [...t.h.map((i) => `h${i}`), ...t.l.map((i) => `l${i}`)].join(',');
  return `${body}\n\n<!--ck-toggles:${tokens}-->${trail ? '\n' : ''}`;
}
