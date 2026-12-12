/** Page zoom for the desktop menu (View → Zoom in, Zoom out, Actual size). Not saved: each launch starts at 100%. */
let level = 1;
const MIN = 0.8;
const MAX = 1.6;

export function zoomBy(action: string): number {
  if (action === 'zoom-in') level = Math.min(MAX, Math.round((level + 0.1) * 10) / 10);
  else if (action === 'zoom-out') level = Math.max(MIN, Math.round((level - 0.1) * 10) / 10);
  else level = 1;
  // CSS zoom is supported by the web views Wails uses (WebKit, WebView2).
  document.documentElement.style.zoom = String(level);
  return level;
}
