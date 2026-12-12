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
      // Radii come from the --radius tokens (tokens.css); only 0 is written as a number.
      const m = /border-radius:\s*(\d+)px/.exec(line);
      if (m && m[1] !== '0') warn('literal radius (use a --radius token)', file, n, line);
      const sp = /\b(?:padding|margin|gap)[a-z-]*:\s*([^;]*)/.exec(line);
      if (sp && /\b(?:[3579]|[0-9]*[13579])px\b/.test(sp[1]) && !/\b1px\b/.test(sp[1]))
        warn('odd spacing (use the 2 px grid or a --space token)', file, n, line);
    } else {
      if (/\bborderRadius:\s*(?!0\b)\d+/.test(line)) warn('inline radius (use a --radius token)', file, n, line);
      if (/\b(?:padding|margin|gap)[A-Za-z]*:\s*(?:[3579]|[0-9]*[13579])\b(?![.\d])/.test(line) && !/:\s*1\b/.test(line))
        warn('odd inline spacing (use the 2 px grid or a --space token)', file, n, line);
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
