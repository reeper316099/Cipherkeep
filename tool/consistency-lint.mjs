#!/usr/bin/env node
// Consistency lint: finds the small inconsistencies that make an app feel unfinished.
//   node tool/consistency-lint.mjs            report warnings, exit 0 (what CI runs for now)
//   node tool/consistency-lint.mjs --strict   exit 1 if there is any warning (turn on once the count is zero)
// No dependencies. Rules are plain regular expressions, so they are best effort; each prints file:line.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'apps/web/src');
const strict = process.argv.includes('--strict');

/** Colors may be written as hex only in these files (the token file and the code that reads tokens or draws charts). */
const COLOR_FILES = new Set(['styles/tokens.css', 'lib/theme.ts', 'lib/overview.ts']);
/** The radii on the scale (tokens.css): 4, 6 and 10 px, plus 0, pills and circles. */
const RADII = new Set(['0', '2', '4', '6', '10', '999', '50%']);

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const f = path.join(dir, name);
    if (statSync(f).isDirectory()) yield* walk(f);
    else if (/\.(css|ts|tsx)$/.test(name)) yield f;
  }
}

const warnings = [];
const warn = (rule, file, line, text) =>
  warnings.push({ rule, where: `${path.relative(ROOT, file)}:${line}`, text: text.trim().slice(0, 100) });

for (const file of walk(SRC)) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  const isCss = file.endsWith('.css');
  const isGallery = rel.startsWith('features/gallery/');
  const text = readFileSync(file, 'utf8');
  const lines = text.split('\n');

  lines.forEach((line, i) => {
    const n = i + 1;
    if (!COLOR_FILES.has(rel) && !isGallery && /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])/.test(line) && !/^\s*(\/\/|\/\*|\*)/.test(line))
      warn('hard-coded color (use a token)', file, n, line);
    if (isCss) {
      const m = /border-radius:\s*(\d+)px/.exec(line);
      if (m && !RADII.has(m[1])) warn('radius off the scale (4, 6, 10)', file, n, line);
    } else {
      if (/\bconsole\.(log|debug|info|warn|error)\(/.test(line)) warn('console output left in', file, n, line);
      if (/\b(TODO|FIXME|lorem ipsum)\b/i.test(line)) warn('TODO or placeholder text', file, n, line);
      if (/(favourite|colour|behaviour|centre)/i.test(line) && !/^\s*(\/\/|\/\*|\*)/.test(line) && !/\bclassName|data-/.test(line))
        warn('British spelling (the app uses American)', file, n, line);
      if (/['"`>]\s*(undefined|null|NaN)\s*['"`<]/.test(line)) warn('"undefined", "null" or "NaN" as text', file, n, line);
    }
  });

  if (!isCss && file.endsWith('.tsx') && !isGallery) {
    // An icon-only button must say what it does: aria-label (or title) on the button.
    for (const m of text.matchAll(/<button\b([^>]*)>\s*<Icon[A-Za-z]*\b[^>]*\/>\s*<\/button>/g)) {
      if (!/aria-label|aria-labelledby|title=/.test(m[1])) {
        const n = text.slice(0, m.index).split('\n').length;
        warn('icon-only button without a label', file, n, m[0].replace(/\s+/g, ' '));
      }
    }
  }
}

const byRule = new Map();
for (const w of warnings) byRule.set(w.rule, [...(byRule.get(w.rule) ?? []), w]);
for (const [rule, list] of byRule) {
  console.log(`\n${rule}: ${list.length}`);
  for (const w of list.slice(0, 12)) console.log(`  ${w.where}  ${w.text}`);
  if (list.length > 12) console.log(`  … and ${list.length - 12} more`);
}
console.log(`\n${warnings.length} warning${warnings.length === 1 ? '' : 's'}${strict ? ' (strict mode)' : ''}`);
process.exit(strict && warnings.length ? 1 : 0);
