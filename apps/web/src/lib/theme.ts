import type { Settings } from './api';

export const ACCENT_PRESETS = [
  { name: 'Mint', value: '#38e8c6' },
  { name: 'Cyan', value: '#22d3ee' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Amber', value: '#fbbf24' },
  { name: 'Rose', value: '#fb7185' },
  { name: 'Green', value: '#4ade80' },
];

/** The accent a new library starts with (also the Go default in go/internal/domain/config.go). */
export const DEFAULT_ACCENT = '#fbbf24';

/** Colors that tell the graph's item types apart. They are categories, not theme colors, so they do not follow the accent. */
export const CATEGORY_COLORS: Record<string, string> = {
  commands: '#38e8c6',
  concepts: '#8b5cf6',
  labs: '#fb7185',
  projects: '#fbbf24',
  log: '#22d3ee',
  notes: '#4ade80',
  snippets: '#f472b6',
};
/** Used for an item type the graph does not know. */
export const UNKNOWN_CATEGORY_COLOR = '#888888';

export function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance. */
export function luminance([r, g, b]: [number, number, number]): number {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Dark label colour for bright accents (tokens.css uses the same value as the static default). */
export const ON_ACCENT_DARK = '#04110e';

/**
 * Text colour that stays readable on a solid accent background: whichever of the dark label colour and white has the
 * higher contrast. A fixed luminance cut-off picked white for Rose (2.7:1); comparing both always picks the better one.
 */
export function onAccent(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return ON_ACCENT_DARK;
  const l = luminance(rgb);
  const dark = luminance(hexToRgb(ON_ACCENT_DARK)!);
  return (l + 0.05) / (dark + 0.05) >= 1.05 / (l + 0.05) ? ON_ACCENT_DARK : '#ffffff';
}

export function resolveTheme(theme: Settings['theme'], systemDark: boolean): 'dark' | 'light' {
  return theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
}

export function applyTheme(
  s: Pick<Settings, 'theme' | 'accent' | 'density' | 'blurSensitive'>,
  root = document.documentElement,
): void {
  const dark =
    typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = resolveTheme(s.theme, dark);
  root.dataset.density = s.density;
  const rgb = hexToRgb(s.accent) ?? hexToRgb(DEFAULT_ACCENT)!;
  root.style.setProperty('--accent', `rgb(${rgb.join(' ')})`);
  root.style.setProperty('--accent-rgb', rgb.join(' '));
  root.style.setProperty('--on-accent', onAccent(s.accent));
  root.classList.toggle('blur-sensitive', s.blurSensitive);
}
