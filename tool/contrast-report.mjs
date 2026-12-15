#!/usr/bin/env node
// Contrast report: reads the colour tokens in apps/web/src/styles/tokens.css and checks every text/background pair the app
// uses, in both themes and with every accent preset, against WCAG (4.5:1 for text). No dependencies.
//   node tool/contrast-report.mjs           print the table, exit 1 if any pair fails
//   node tool/contrast-report.mjs --write   also write docs/redesign/CONTRAST.md
//   node tool/contrast-report.mjs --tokens  print every colour token resolved to hex, dark and light (default accent)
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
// lib/theme.ts sets --accent and --on-accent at run time; withAccent() below does the same for each preset.
const themes = {
  dark: { ...base, ...block(":root[data-theme='dark']") },
  light: { ...base, ...block(":root[data-theme='light']") },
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
  ['Secondary text on page', '--text-secondary', '--bg'],
  ['Secondary text on card', '--text-secondary', '--surface'],
  ['Secondary text on raised surface', '--text-secondary', '--surface-3'],
  ['Muted text on page', '--text-muted', '--bg'],
  ['Muted text on card', '--text-muted', '--surface'],
  ['Muted text on raised surface', '--text-muted', '--surface-3'],
  ['Text in the sidebar', '--text-secondary', '--sidebar'],
  ['Primary button label', '--on-accent', '--primary'],
  ['Accent text on page', '--accent-text', '--bg'],
  ['Accent text on card', '--accent-text', '--surface'],
  ['Success text on card', '--success', '--surface'],
  ['Warning text on card', '--warning', '--surface'],
  ['Danger text on card', '--danger', '--surface'],
  ['Info text on card', '--info', '--surface'],
  ['State ok text on page', '--state-ok', '--bg'],
  ['State ok text on card', '--state-ok', '--surface'],
  ['State attention text on page', '--state-attention', '--bg'],
  ['State attention text on card', '--state-attention', '--surface'],
  ['State alert (ice) text on page', '--state-alert', '--bg'],
  ['State alert (ice) text on card', '--state-alert', '--surface'],
  ['State danger small text on page', '--state-danger-text', '--bg'],
  ['State danger small text on card', '--state-danger-text', '--surface'],
];
// The accent presets in apps/web/src/lib/theme.ts. Pairs that depend on the accent are checked for each one.
const ACCENTS = { Amber: '#fbbf24', Mint: '#38e8c6', Cyan: '#22d3ee', Violet: '#8b5cf6', Rose: '#fb7185', Green: '#4ade80' };
const ACCENT_PAIRS = PAIRS.filter(([, fg]) => fg === '--on-accent' || fg === '--accent-text');

/** The theme's tokens with a given accent, and --on-accent picked the way lib/theme.ts onAccent() picks it. */
function withAccent(t, accent) {
  const l = lum(hex(accent));
  const dark = lum(hex('#04110e'));
  const label = (l + 0.05) / (dark + 0.05) >= 1.05 / (l + 0.05) ? '#04110e' : '#ffffff';
  return { ...themes[t], '--accent': accent, '--on-accent': label };
}

let failed = 0;
function cell(theme, fg, bg, label) {
  const a = resolve(theme[fg], theme);
  const b = resolve(theme[bg], theme);
  if (!a || !b) {
    console.error(`cannot resolve ${label} (${fg} on ${bg})`);
    failed++;
    return 'n/a';
  }
  const r = ratio(a, b);
  if (r < 4.5) failed++;
  return `${r.toFixed(1)}${r >= 4.5 ? '' : ' FAIL'}`;
}

const rows = PAIRS.map(([label, fg, bg]) => {
  const [d, l] = ['dark', 'light'].map((t) => cell(withAccent(t, ACCENTS.Amber), fg, bg, label));
  return `| ${label} | ${d} | ${l} |`;
});
const accentRows = [];
for (const [name, value] of Object.entries(ACCENTS)) {
  for (const [label, fg, bg] of ACCENT_PAIRS) {
    const [d, l] = ['dark', 'light'].map((t) => cell(withAccent(t, value), fg, bg, `${label} (${name})`));
    accentRows.push(`| ${name} | ${label} | ${d} | ${l} |`);
  }
}

const toHex = (c) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
if (process.argv.includes('--tokens')) {
  // Resolved colour tokens for the default accent: the table in docs/ui-overhaul/phase-3-design-system.md.
  const names = [...new Set([...Object.keys(themes.dark), ...Object.keys(themes.light)])];
  for (const n of names) {
    const [d, l] = ['dark', 'light'].map((t) => {
      const th = withAccent(t, ACCENTS.Amber);
      const c = resolve(th[n], th);
      return c ? toHex(c) : null;
    });
    if (d || l) console.log(`| \`${n}\` | ${d ?? '-'} | ${l ?? '-'} |`);
  }
  process.exit(0);
}

const table = [
  '# Contrast',
  '',
  'Generated by `tool/contrast-report.mjs` from `apps/web/src/styles/tokens.css`. Text needs 4.5:1 (WCAG AA).',
  '',
  '## With the default amber accent',
  '',
  '| Pair | Dark | Light |',
  '| --- | --- | --- |',
  ...rows,
  '',
  '## Accent-dependent pairs, for every accent preset',
  '',
  '| Accent | Pair | Dark | Light |',
  '| --- | --- | --- | --- |',
  ...accentRows,
  '',
].join('\n');
console.log(table);
if (process.argv.includes('--write')) writeFileSync(path.join(ROOT, 'docs/redesign/CONTRAST.md'), table);
console.log(failed ? `${failed} pair(s) fail` : 'all pairs pass');
process.exit(failed ? 1 : 0);
