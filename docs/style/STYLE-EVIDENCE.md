# Style evidence: Modern Cyber (Phase 0)

**Status:** Phase 0 only. Nothing in the app was changed. This file is the evidence the later phases build on.
**Date:** 2026-12-15
**Reference:** three screenshots of A Better Antivirus (ABA), saved locally in `reference/aba-screens/` (gitignored through
`.git/info/exclude`, never committed), plus a read-only clone of ABA's public repo in `reference/aba/`.

How to read the numbers: every pixel measurement was made with a small Go program that reads the PNGs directly (not by eye)
unless a row says "by eye". The screenshots are 1600 × 1000. I do not know the device scale factor, so sizes are in
screenshot pixels, not CSS pixels. Anything I could not measure is marked **unverified**.

## 1. What the three screenshots show

| Shot | Screen | State | Atmosphere |
| --- | --- | --- | --- |
| IMG 1 | Incident detail: "What … did" | Alert (caught, contained) | Near-black with a blue-white node web; red hero object |
| IMG 2 | Home | Fine ("Protected") | Near-black with a green glowing node web |
| IMG 3 | Home | Alert ("Frozen.") | Same web in ice blue with a red object in a glass cube; amber callout |

## 2. Colours (measured)

Dominant colours across each whole image (8-level buckets, so each value is within ±4 of the real one):

| Colour | Share | Where |
| --- | --- | --- |
| `#0C0C0C` / `#040404` | 24–30% | page background (near-black, almost neutral) |
| `#1C1C1C` / `#141414` | 8–15% | card and rail surfaces, neutral shots |
| `#1C241C`, `#141C14`, `#04140C` | 10–14% (green shot) | green-tinted surfaces and glow |
| `#141C1C`, `#1C2424` | 3–6% | ice-tinted surfaces |
| `#241C1C`, `#0C0404` | ~4% (alert shot) | red-tinted surfaces |

Point samples (exact pixel colour at one spot; a gradient means a neighbouring pixel can differ):

| Role | Sample | Note |
| --- | --- | --- |
| Top bar / page background | `#0B0E0B` | green-tinted black in the "fine" state |
| Page background, alert shot | `#141915` at the left edge | tinted by the glow, not the base colour |
| Rail | `#161C18` | slightly lighter than the page |
| Rail active tile | `#2A3730` | lighter, green-grey |
| Card (Protection level) | `#1B221D` | |
| Card (timeline, alert) | `#1D231F` | warm-red tint appears towards the left |
| Card (do-now list) | `#1E2621` | |
| Unselected tile | `#151A16` | |
| Selected tile | `#3ABB77` (mid-gradient) | bright green gradient with a big number |
| Ice panel (timeline end) | `#242F32` to `#2B383C` | frosted blue-grey |
| Callout (amber) | `#342E1B` fill, `#39311D` border | the border is lighter than the fill, but only slightly (**unverified**: the exact 1px border colour was hard to hit) |
| "Kill it" button | `#F85543` top to `#F33E2E` bottom | glossy red, light top |
| Success text/dot | about `#34E08B` | **unverified** (sampled only from glow pixels) |

Text contrast, measured from the images (background = most common colour in the box; text = average of the strongest 5% of
pixels). These are what ABA actually does, not a rule I am copying:

| Text | Colour on background | Ratio |
| --- | --- | --- |
| Headline "Protected" | `#F9FCF8` on `#020602` | 19.7 : 1 |
| Card title / big value | `#FBFEFB` on `#121612` | 18.0 : 1 |
| Muted label ("Traps") | `#BFC7C1` on `#1E2622` | 9.0 : 1 |
| Muted detail (activity row) | `#A6AFA9` on `#1E2A22` | 6.6 : 1 |
| Muted body on a card | `#B0B3AD` on `#0A0A06` | 9.3 : 1 |
| Ice link | `#B8E5F9` on `#0E1612` | 13.7 : 1 |
| Ice timestamp on the ice panel | `#B7E8FC` on `#2E3A3E` | 8.9 : 1 |
| Caption on the ice panel | `#A9B7B8` on `#2E3A3E` | 5.7 : 1 |
| Callout text on amber | `#FEFEFB` on `#2E2A1E` | 14.2 : 1 |
| **Helper line over the glow (IMG 3)** | `#7A7D78` on `#0A0A0A` | **4.7 : 1, the weakest text in the set** |

Findings:
- Nearly all text is far above 4.5 : 1. The style is "very bright text on very dark surfaces", so passing contrast is
  easy. The one weak spot is the muted helper line that sits over art (4.7 : 1 and the background there is a glow, so it
  varies). The app version of that line must be lighter.
- The page is **almost neutral black** with only a faint state tint. The strong colour comes from the glow, the hero art and
  small accents, not from tinting every surface.
- Three rows of my measurements were wrong because my box missed the text (the red "−1.8 s" timestamp, the
  "Recommended" sublabel and a code-block sample). I left them out rather than report a bad number.

## 3. Shape, size and spacing

Measured from pixel positions (by eye on the coordinates, ±4 px):

| Thing | Size | Corner radius |
| --- | --- | --- |
| Floating rail | 75 px wide, 920 px tall, 16 px from the left edge | fully round ends (about 37 px) |
| Rail active tile | about 70 × 58 | about 20 px |
| Large cards (Protection level, Traps, promo, timeline, activity) | 376 px wide for the right column, up to 1417 px wide for the timeline | about 28–34 px |
| Buttons ("Kill it", "Unfreeze once", "It's mine") | 76 px tall; "Kill it" is 184 wide | about 20–22 px |
| Chips ("Look again", "Copy raw") and glass pills | 37 px tall | fully round |
| Tiles in the Traps group | about 100 × 178 | about 24 px |
| Gap between rail and content | about 60 px | |
| Gap between stacked cards | about 20–24 px | |

Type sizes (cap heights measured, size inferred with a typical 0.72 cap-height ratio, so ±10%):

| Text | Cap height | Estimated size |
| --- | --- | --- |
| "Protected" headline (calm state) | 56 px | about 78 px |
| "Frozen." headline (alert state) | about 82 px | about 110 px |
| "What NitroGen-Free.exe did" (detail page title) | about 50 px | about 70 px |
| "Balanced" (dial value) | 23 px tall word | about 32 px |
| Sentence under the headline | digits about 24 px by eye | about 26 px (**unverified**) |

Finding: the prompt says headlines are "90–110 px". The measured values are **78 px on the calm Home screen, about 110 px
on the alert Home screen, about 70 px on a detail page**. So the headline is bigger when something happened. That is worth
copying as a principle (calm = large, alert = larger), not as numbers.

## 4. Font

I cannot name the font from screenshots alone, so this is **unverified**. The letterforms (double-storey "a", straight
terminals, tall x-height, tabular-looking digits in "0:53" and "+0.12 s") are in the Inter / Geist / Manrope family. The code
blocks use a monospace with slab-style serifs (the "https://discord.com/…" lines).

Plan: keep **Inter Variable**, which is already bundled (SIL Open Font License) and so adds no dependency. Phase 2 can
test Geist or Manrope in a mockup if Inter looks too plain, but any new font must be bundled and logged in
`THIRD-PARTY-LICENSES.md`. Monospace stays JetBrains Mono (already bundled), used only in code blocks.

## 5. Components I can see

Floating rail with icon over label and a status dot with the version at the bottom; slim top bar (logo, name, state text in
colour); state headline plus one sentence with bold, coloured numbers; glass pills with live dots floating on the art;
summary card with a progress bar and chevron; dial with ticks, a glowing arc, a metal knob and endpoint labels; a tile group
where the selected tile is a bright gradient; a promo card with an amber outline and a round play button; an activity list
card (icon, name, one detail line, relative time, "See all history" link); amber callout with a circled icon; action row (a
red "Recommended" primary, two dark secondaries, a muted helper line, a text link with a chevron); a horizontal timeline
with icon nodes, coloured relative timestamps, a red-to-amber track, and a frosted ice end segment with a watermark; a
numbered "Do these now" list with inline action buttons; an evidence card with a code block and a Copy button; a "held for
0:53" live chip; three pill buttons under a detail-page verdict.

## 6. What I cannot determine from the screenshots (all **unverified**)

- The exact font, exact hex of the success green, ice blue, amber border and code colour.
- Animation timing and easing, hover, pressed, focus and disabled states, and every loading, empty and error state.
- Light mode (none shown), small-window layout, and how the dial behaves.
- Whether the glow and glass are CSS or pre-rendered images, and how heavy they are.
- Which parts are real 3D renders (the glass cube and the node web almost certainly are, not CSS).

## 7. The ABA repository (secondary evidence)

I cloned `vulnix0x4/a-better-antivirus` (depth 1) into `reference/aba/` and read the README and file tree.
- The repo holds the **Go engine and installers** (`cmd/aba`, `internal/*`, `installer`, `packaging`) and the marketing
  images in `docs/`. It contains **no UI source**: no CSS, no components, no design tokens. So there is nothing to read for
  exact values; the three screenshots remain the only evidence.
- `docs/app-home.webp`, `app-frozen.webp` and `app-report.webp` are the same screens as my screenshots.
- Licence: the engine is GPL-3.0 and the desktop app has its own "free to use, as is" licence (`LICENSE-APP.md`). Another
  reason to copy nothing: I would have no right to reuse the art or text.
- The README is the source of the product's voice (short, plain, specific). I use it only to confirm tone, not wording.

## 8. Audit of Cipherkeep today (no changes made)

**Stack:** Go 1.x + Wails v2 (WebKit on macOS, WebView2 on Windows, WebKitGTK on Linux); React 18, TypeScript, Vite 7,
HashRouter; plain CSS in `tokens.css`, `base.css` and `components.css` (about 80 kB together); Inter Variable and
JetBrains Mono Variable bundled through `@fontsource`. Details are in `docs/ui-overhaul/phase-1-audit.md`.

**Baseline.** I did not re-run anything in this phase: there is no `node_modules` (I deleted it after the last session) and
installing needs your OK. The most recent full run was on commit `d58c25e` (1.7.0), earlier today:
typecheck clean; 172 unit tests pass; ESLint 0 errors and 2 old warnings; consistency lint 0 warnings; contrast report all
pairs pass; Go tests pass; production build OK (main script chunk 1,253 kB, 368 kB gzip, mostly the Markdown editors);
Playwright 10 of 10 in WebKit and in Chromium, axe clean in both themes. CI on the release commit (macOS, Windows, Linux)
passed after the cancelled macOS jobs were re-run. Startup time: **not measured** (`docs/PERFORMANCE.md` has older numbers).

**Where the screens are:** 13 routes in `App.tsx` (Home, Review, Commands, Concepts, Notes, Snippets, Labs, Projects,
Learning log, Questions, Graph, Import and export, Settings) plus the vault unlock screen, the command palette, dialogs and
toasts. The Feature Parity Map already exists in `docs/redesign/PARITY.md` (52 lines); I would extend it, not start over.

**The app's real states.** There is one genuinely computed state: the "threat level" on Home, from
`go/internal/study/stats.go`: score = 10 × days idle + 2 × cards overdue (max 20) − 3 × streak days (max 14), giving LOW
(under 20), MODERATE (under 50), ELEVATED (under 90) or HIGH. It already shows as a pill on Home. Other real states: the
number of cards due (and zero due), the streak, a fresh empty library, and the encrypted vault locked or unlocked.

| App state | Style state | Colour | Source (real) |
| --- | --- | --- | --- |
| LOW, or nothing due | ok | green | threat level, due count |
| MODERATE or ELEVATED | attention | amber | threat level |
| HIGH (long idle, many overdue) | alert | red/ice | threat level |
| Vault locked | contained | ice | vault status |
| Empty library | calm default, no drama | neutral | `Empty` flag |

Honesty note: a study app has no real "incident". "Alert" here means "practice has gone stale", so the copy must stay
encouraging ("You've been away 9 days"), never alarming. The existing hacker-flavoured wording ("Threat level") is already in
the app and is part of its identity; I would keep it but soften the red.

**Ten biggest visual gaps against this style (today's app, after the 1.7.0 overhaul):**
1. Home's glow and hero are the same in every state; only a small pill shows the threat level.
2. The Home title ("Pick up where you left off") is not a state word, and the due number competes with it.
3. No hero art at all; the hero is text and a number.
4. Largest radius is 16 px; the style uses about 28–34 px on cards and 20 px on buttons.
5. The sidebar is a flat docked column, not a floating rail.
6. The top bar shows the screen name, not the app's state.
7. Surfaces are mostly flat; glass, inner highlight and tinted depth are barely used.
8. Review has no tactile control (the session-size dropdown could be a segmented control).
9. No storytelling timeline; the learning log is a calendar and a list.
10. Copy is functional, not "what happened, what it means, what to do" with one recommended action.

**Which signature elements fit (my proposal, to confirm in Phase 2):**

| Element | Fit | Honest version for Cipherkeep |
| --- | --- | --- |
| State headline + ambient glow | Yes | From the real threat level and due count |
| Hero art | Yes | A constellation of the user's own linked notes and domains (the graph data is real), recoloured per state |
| Glass pills with live dots | Yes | Top domains from the skill map, with their real scores |
| Floating pill rail | Partly | 13 destinations do not fit a 5-item icon rail (see question 2) |
| Callout + action row | Yes | e.g. "12 cards are overdue" with Start review (Recommended), Review only the oldest 10 (only if that exists) |
| Timeline of the moment | Partly | A "your last 7 days" timeline from real review and log events; no invented events |
| Bento overview | Yes | Tile group = collection chooser; dial/segmented = session size; summary card = streak/retention |
| Detail page "Do these now" | Drop or adapt | There are no real "steps" to do; closest honest version is "Up next" from the recommendations engine |

## 9. Similarity guardrails

Not copied and not to be copied: ABA's gem logo and wordmark, the node-network and glass-cube art, its icons and its
words ("Frozen.", "Protected.", "bait", "Kill it", "Unfreeze once", "It's mine"). What I take as principle: a state word as the
headline, a state-coloured atmosphere, big radii on dark glass, plain-language consequences with one recommended action,
and storytelling through a timeline.

## 10. Open questions for you

1. **Intensity:** A (subtle: glass UI, almost no art), B (full Modern Cyber), or C (maximum: big hero art and strong glow)?
2. **Navigation:** ABA's rail has 5 items; Cipherkeep has 13 screens with counts. Keep all 13 in a floating glass sidebar
   (still collapsible to icons), or regroup into about 5 rail items with sub-pages?
3. **Accent and light theme:** Cipherkeep lets you choose an accent (7 presets or custom) and Dark, Light or System. Keep
   both (state colours stay fixed; your accent colours buttons and selection; light is a secondary, real light design), or go
   dark-only with one fixed accent?
