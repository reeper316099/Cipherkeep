// Shared by the contrast specs. For every visible text element inside `root`, compares its real colour with the brightest 2%
// of the pixels behind it, measured on a copy of the page with all text made transparent (so glow, art, glass and
// gradients are included). Needs 4.5:1, or 3:1 for large text (24 px, or 18.66 px and bold). Returns the failures.
import type { Page } from '@playwright/test';

export async function contrastFailures(page: Page, root: string, label: string): Promise<{ failures: string[]; texts: number }> {
  // A theme switch eases colours over a moment. On a slow runner the text colour read below could still be the old theme's
  // while the screenshot is already the new one, so stop all transitions and animations, then let two frames pass.
  const settle = await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  await page.waitForTimeout(150);
  const items = await page.evaluate((sel) => {
    const out: { t: string; x: number; y: number; w: number; h: number; col: string; size: number; bold: boolean }[] = [];
    const rootEl = document.querySelector(sel);
    if (!rootEl) return out;
    const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const probe = document.createElement('i');
    probe.style.color = 'var(--text)';
    document.body.append(probe);
    const textCol = getComputedStyle(probe).color;
    probe.remove();
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement!;
      // Decorative (aria-hidden) text and disabled controls are exempt from contrast rules (WCAG 1.4.3).
      if (!n.nodeValue!.trim() || el.closest('svg, script, style, [aria-hidden="true"], [disabled], [aria-disabled="true"]')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      if (b.width < 2 || b.height < 2 || b.top > innerHeight || b.bottom < 0 || b.left > innerWidth || b.right < 0) continue;
      // Gradient text (transparent fill) is judged by the page text colour it fades from.
      const col = cs.webkitTextFillColor === 'rgba(0, 0, 0, 0)' ? textCol : cs.color;
      out.push({ t: n.nodeValue!.trim().slice(0, 30), x: b.left, y: b.top, w: b.width, h: b.height, col, size: parseFloat(cs.fontSize), bold: parseInt(cs.fontWeight) >= 600 });
    }
    return out;
  }, root);
  const style = await page.addStyleTag({
    content: '*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}.home-state{background-image:none!important}',
  });
  await page.waitForTimeout(250);
  const shot = (await page.screenshot()).toString('base64');
  await style.evaluate((el) => (el as unknown as { remove(): void }).remove());
  const res = await page.evaluate(
    async ({ shot, items }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + shot;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const k = c.width / innerWidth;
      const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const toRgb = (css: string) => {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = '#000';
        probe.fillStyle = css;
        probe.fillRect(0, 0, 1, 1);
        const px = probe.getImageData(0, 0, 1, 1).data;
        return [px[0]!, px[1]!, px[2]!];
      };
      const L = (r: number, gg: number, b: number) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b);
      };
      return items.map((it) => {
        const x = Math.max(0, Math.floor(it.x * k)), y = Math.max(0, Math.floor(it.y * k));
        const w = Math.min(c.width - x, Math.ceil(it.w * k)), h = Math.min(c.height - y, Math.ceil(it.h * k));
        if (w < 1 || h < 1) return { t: it.t, ratio: 99, need: 4.5, col: it.col };
        const d = g.getImageData(x, y, w, h).data;
        const ls: number[] = [];
        for (let i = 0; i < d.length; i += 4) ls.push(L(d[i]!, d[i + 1]!, d[i + 2]!));
        ls.sort((a, b) => a - b);
        const bg = ls[Math.floor(ls.length * 0.98)] ?? 0;
        const m = toRgb(it.col);
        const fl = L(m[0]!, m[1]!, m[2]!);
        const ratio = (Math.max(fl, bg) + 0.05) / (Math.min(fl, bg) + 0.05);
        const large = it.size >= 24 || (it.size >= 18.66 && it.bold);
        return { t: it.t, ratio, need: large ? 3 : 4.5, col: it.col };
      });
    },
    { shot, items },
  );
  await settle.evaluate((el) => (el as unknown as { remove(): void }).remove());
  const failures = res.filter((r) => r.ratio < r.need).map((r) => `${label}: "${r.t}" ${r.ratio.toFixed(1)}:1 (needs ${r.need}) colour ${r.col}`);
  return { failures, texts: res.length };
}
