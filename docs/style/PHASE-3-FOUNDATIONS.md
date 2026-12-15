# Modern Cyber phase 3: foundations

**Status:** done, waiting for "go" to start Phase 4. Only tokens, base styles and the state wiring changed; no layout or behaviour did.

## What changed
- **`styles/tokens.css`**
  - Dark palette is now near-neutral green-black (`#070A09` page, `#111715` card, text `#F2F5F4` / `#D3DAD7` / `#A7B1AD`).
  - New radii: `--radius-lg` 16, `--radius-xl` and `--radius-card` 28, `--radius-control` 16. Every existing rule that uses the tokens follows.
  - New state tokens: `--state-ok`, `--state-attention`, `--state-alert` (ice), `--state-danger`, and `--state-danger-text` for small red text (the mockup finding). Light theme has darker equivalents. They do not change with the accent.
  - New `--mood`, `--mood-text`, `--mood-soft`, set by `html[data-state]`.
  - New type tokens: `--text-state` (64 to 112 px), `--text-stat`, `--leading-state`, `--tracking-state`.
  - New glass tokens (`--glass`, `--glass-solid`, `--scrim`, `--glass-blur`) and effect switches `--fx-ambient`, `--fx-art`.
  - `--rail-w` 72 px.
- **`styles/base.css`:** `.t-state`, `.t-stat`, `.glass` (blur with a solid fallback via `@supports`), `.ambient` (state glow; opacity and gradient only), `.mood-dot`.
- **Reduce effects:** `html[data-effects='off']`, and automatically `prefers-reduced-transparency`, turn off the glow, art and blur. Reduced motion was already honoured. The in-app switch is added with the Settings work in a later phase; the code path and storage key (`ck.effects`) exist now.
- **`lib/mood.ts` (new):** maps the real threat level to a mood (LOW calm, MODERATE/ELEVATED attention, HIGH alert; vault locked is "contained"; no data or an empty library is neutral) and holds the headline words.
- **`Shell.tsx`** sets `data-state` from the overview; **`VaultGate.tsx`** sets `contained` while locked. **`components.css`:** `.app` background is now transparent (the page colour is on `body`), so the glow can sit behind it.
- **Tools:** `tool/contrast-report.mjs` now also checks the state colours on page and card, in both themes and all six accents.

## Results (real numbers)
| Check | Result |
| --- | --- |
| typecheck | 0 errors |
| vitest | 185 pass (181 + 4 new mood tests) |
| eslint | 0 errors, 2 old warnings |
| consistency lint (strict) | 0 warnings |
| contrast report | all pairs pass, including the 8 new state pairs |
| Playwright WebKit | 11 passed, 1 skipped (axe included) |
| CSS size | 67.62 kB (was 64.97), main JS 1,254.19 kB (was 1,253.50) |

## Checked by eye
Home in dark and light renders correctly with the new palette and radii; the calm green glow is visible at the top edge in dark. Other mood colours in the real app, and Chromium, are **unverified** in this phase (the Phase 8 pass covers them).

## Known, left for later phases
Hex values for the hero art, the Home hero gradient and chart colours still use the old amber and violet; Phase 5 replaces them. The "Reduce effects" switch has no button yet.
