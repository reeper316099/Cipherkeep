# Modern Cyber phase 4: component kit

**Status:** done, waiting for "go" to start Phase 5 (shell and Home). Visual layer only; no component behaviour, props or data changed.

## What changed
New file `apps/web/src/styles/cyber.css`, loaded after `components.css`. It restyles the shared pieces and adds the new ones. Tokens only (the lint still reports 0 warnings).

| Piece | Modern Cyber treatment |
| --- | --- |
| `.btn` | 40 px (sm 32, lg 52), radius 16, accent gradient with a coloured glow for primary, `.btn-sub` second line ("Recommended"), `.stack-label` |
| `.card` | radius 28, hairline border; `.glass-card` adds blur (solid fallback via `@supports`, effects-off and reduced-transparency) |
| `.chip`, `.badge` | taller; new `.badge.ok / .attention / .alert / .hot` in the fixed state colours, always with a word |
| `.dpill` (new) | domain pill: state dot, name, score |
| `.seg` | frosted track, selected segment uses the accent gradient |
| `.tiles` / `.tile` (new) | "Review from" style choice with a big number and caption |
| `.callout-state` (new) | one sentence in the state colour, with an icon and a bold lead |
| `.stat-tile` (new) | big tabular number, label, meter |
| `.timeline` (new) | 7-day track; real gaps are dashed hollow markers labelled "Quiet"; a frosted "Today" end segment |
| Shell | floating glass sidebar and a pill-shaped top bar (screens wider than 640 px; the phone drawer is unchanged); `.app` gets 12 px padding and gap |

`[data-state]` rules in `tokens.css` now work on any element (not only `<html>`), so the gallery can show every state side by side. Light-theme `--state-ok` darkened from `#047857` to `#046C4E` because the tinted "ok" badge was 4.49:1.

## Gallery
`#/gallery` (dev build, `VITE_GALLERY=1`) gains two sections: **States** (Sharp, Drifting, Rusty, Locked, each with badge, domain pills, callout and timeline) and **Accent on every control** (all six accents with button, segmented control, tiles, plus a stat tile and a glass card).

## Results (real numbers)
| Check | Result |
| --- | --- |
| typecheck | 0 errors |
| vitest | 185 pass |
| eslint | 0 errors, 2 old warnings |
| consistency lint (strict) | 0 warnings |
| contrast report | all pairs pass |
| tinted pairs (callout, badge on state tints) | lowest 4.5:1 light (ok badge, after the fix 5.2), 6.1 dark; measured by a script, not part of the report yet |
| Playwright | WebKit and Chromium: 22 passed, 2 skipped (axe included) |
| CSS size | 75.6 kB, 15.0 kB gzip (Phase 3: 67.6 kB) |

## Seen by eye (WebKit, 1360 wide)
Gallery in dark and light: all four states, all six accents, floating sidebar and top bar, glass fallback. A timeline label overlapping its dot and a calm block that rendered grey were found in the screenshots and fixed. **Unverified:** narrow windows with the new padding (Phase 8 covers small sizes), the collapsed icon rail with the floating sidebar, and the app's other screens, which only get the new colours, radii and button/card look until Phases 5 and 6.

## Left for later
Existing screens still use their old layouts (Home hero, Review, Commands). Phase 5 rebuilds the shell and Home with these pieces.
