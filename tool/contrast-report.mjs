#!/usr/bin/env node
// Contrast report: reads the colour tokens in apps/web/src/styles/tokens.css and checks every text/background pair the app
// uses, in both themes, against WCAG (4.5:1 for text). No dependencies.
//   node tool/contrast-report.mjs           print the table, exit 1 if any pair fails
//   node tool/contrast-report.mjs --write   also write docs/redesign/CONTRAST.md
// It understands hex colours, var(--x) and color-mix(in oklab, …) with a percentage, which is all tokens.css uses.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(path.join(ROOT, 'apps/web/src/styles/tokens.css'), 'utf8');

/** The declarations of the rule whose selector contains `needle`, later ones winning, as {name: value}. */
function block(needle) {
  const out = {};
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!m[1].split(',').some((s) => s.trim().endsWith(needle))) continue;
    for (const d of m[2].matchAll(/(--[\w-]+):\s*([^;]+);/g)) out[d[1]] = d[2].trim();
  }
  return out;
}
const base = block(':root'); // a selector that is exactly :root (the dark block lists :root too, so it counts as base)
// lib/theme.ts sets --on-accent at run time (dark text on a bright accent, white on a dark one), so the static value in
// tokens.css is not what the app shows. The default amber is bright, so both themes use the dark label colour.
const RUNTIME = { '--on-accent': '#04110e' };
const themes = {
  dark: { ...base, ...block(":root[data-theme='dark']"), ...RUNTIME },
  light: { ...base, ...block(":root[data-theme='light']"), ...RUNTIME },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const enc = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const toOklab = ([r, g, b]) => {
  const [R, G, B] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const fromOklab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return rgb.map((c) => Math.min(1, Math.max(0, enc(c))));
};

/** Resolves a token value to [r, g, b] (0 to 1) or null when it is not a plain colour (shadows, gradients, rgb alpha). */
function resolve(value, theme, depth = 0) {
  if (depth > 8 || !value) return null;
  let m = /^#([0-9a-f]{3})$/i.exec(value);
  if (m) return resolve('#' + [...m[1]].map((d) => d + d).join(''), theme, depth + 1);
  m = /^#([0-9a-f]{6})$/i.exec(value);
  if (m) return hex(value);
  m = /^var\((--[\w-]+)\)$/.exec(value);
  if (m) return resolve(theme[m[1]], theme, depth + 1);
  m = /^color-mix\(in oklab,\s*(.+?)\s+(\d+)%,\s*(.+?)\)$/.exec(value);
  if (m) {
    const a = resolve(m[1], theme, depth + 1);
    const b = resolve(m[3], theme, depth + 1);
    if (!a || !b) return null;
    const p = Number(m[2]) / 100;
    const [x, y] = [toOklab(a), toOklab(b)];
    return fromOklab(x.map((v, i) => v * p + y[i] * (1 - p)));
  }
  return null;
}
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [label, foreground token, background token]
const PAIRS = [
  ['Text on page', '--text', '--bg'],
  ['Text on card', '--text', '--surface'],
  ['Text on raised surface', '--text', '--surface-3'],
  ['Muted text on page', '--text-muted', '--bg'],
  ['Muted text on card', '--text-muted', '--surface'],
  ['Muted text on raised surface', '--text-muted', '--surface-3'],
  ['Faint text on page', '--text-faint', '--bg'],
  ['Faint text on card', '--text-faint', '--surface'],
  ['Faint text on raised surface', '--text-faint', '--surface-3'],
  ['Primary button label', '--on-accent', '--primary'],
  ['Accent text on page', '--accent-text', '--bg'],
  ['Accent text on card', '--accent-text', '--surface'],
  ['Success text on card', '--success', '--surface'],
  ['Warning text on card', '--warning', '--surface'],
  ['Danger text on card', '--danger', '--surface'],
];

const rows = [];
let failed = 0;
for (const [label, fg, bg] of PAIRS) {
  const cells = ['dark', 'light'].map((t) => {
    const a = resolve(themes[t][fg], themes[t]);
    const b = resolve(themes[t][bg], themes[t]);
    if (!a || !b) return { text: 'n/a', ok: false, missing: true };
    const r = ratio(a, b);
    if (r < 4.5) failed++;
    return { text: r.toFixed(1), ok: r >= 4.5 };
  });
  if (cells.some((c) => c.missing)) {
    console.error(`cannot resolve ${label} (${fg} on ${bg})`);
    failed++;
  }
  rows.push(`| ${label} | ${cells[0].text}${cells[0].ok ? '' : ' FAIL'} | ${cells[1].text}${cells[1].ok ? '' : ' FAIL'} |`);
}
const table = [
  '# Contrast',
  '',
  'Generated by `tool/contrast-report.mjs` from `apps/web/src/styles/tokens.css` with the default amber accent. Text needs 4.5:1.',
  'Other accents are checked in the browser: `lib/theme.ts` picks black or white text for each, and the end-to-end axe run covers the default.',
  '',
  '| Pair | Dark | Light |',
  '| --- | --- | --- |',
  ...rows,
  '',
].join('\n');
console.log(table);
if (process.argv.includes('--write')) writeFileSync(path.join(ROOT, 'docs/redesign/CONTRAST.md'), table);
console.log(failed ? `${failed} pair(s) fail` : 'all pairs pass');
process.exit(failed ? 1 : 0);
